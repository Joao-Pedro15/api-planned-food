import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import sqlite3 from 'sqlite3';

type SqliteRow = Record<string, unknown>;

const prisma = new PrismaClient();

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) {
    return;
  }

  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const match = /^(?:export\s+)?([^=]+)=(.*)$/.exec(trimmed);

    if (!match) {
      continue;
    }

    const key = match[1].trim();

    if (process.env[key] !== undefined) {
      continue;
    }

    let value = match[2].trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function openSqliteDatabase(filePath: string) {
  return new sqlite3.Database(filePath, sqlite3.OPEN_READONLY);
}

function all<T extends SqliteRow>(
  database: sqlite3.Database,
  sql: string,
  params: unknown[] = [],
) {
  return new Promise<T[]>((resolveRows, reject) => {
    database.all(sql, params, (error, rows: T[]) => {
      if (error) {
        reject(error);
        return;
      }

      resolveRows(rows);
    });
  });
}

function close(database: sqlite3.Database) {
  return new Promise<void>((resolveClose, reject) => {
    database.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolveClose();
    });
  });
}

function requiredString(value: unknown, field: string) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Campo obrigatorio ausente ou invalido: ${field}`);
  }

  return value;
}

function nullableString(value: unknown) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  return String(value);
}

function requiredNumber(value: unknown, field: string) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new Error(`Campo numerico obrigatorio invalido: ${field}`);
  }

  return number;
}

function nullableNumber(value: unknown) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

function requiredInt(value: unknown, field: string) {
  const number = requiredNumber(value, field);

  if (!Number.isInteger(number)) {
    throw new Error(`Campo inteiro obrigatorio invalido: ${field}`);
  }

  return number;
}

function requiredBoolean(value: unknown) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return value !== 0;
  }

  if (typeof value === 'string') {
    return ['1', 'true', 'yes'].includes(value.toLowerCase());
  }

  return false;
}

function requiredDate(value: unknown, field: string) {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === 'number') {
    return new Date(value);
  }

  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Campo de data obrigatorio invalido: ${field}`);
  }

  const hasTimezone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(value);
  const normalized = value.includes('T')
    ? value
    : `${value.replace(' ', 'T')}${hasTimezone ? '' : 'Z'}`;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Campo de data obrigatorio invalido: ${field}`);
  }

  return date;
}

function nullableDate(value: unknown, field: string) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  return requiredDate(value, field);
}

async function readTable(database: sqlite3.Database, table: string, orderBy: string) {
  const tableExists = await all<{ name: string }>(
    database,
    'select name from sqlite_master where type = ? and name = ?',
    ['table', table],
  );

  if (tableExists.length === 0) {
    throw new Error(`Tabela "${table}" nao encontrada no SQLite`);
  }

  return all(database, `select * from "${table}" order by "${orderBy}"`);
}

async function migrateRows<T extends SqliteRow>(
  label: string,
  rows: T[],
  migrateRow: (row: T) => Promise<unknown>,
) {
  for (const row of rows) {
    await migrateRow(row);
  }

  console.log(`${label}: ${rows.length} registro(s) migrado(s)`);
}

async function printTableCounts(database: sqlite3.Database) {
  for (const table of [
    'users',
    'categories',
    'foods',
    'amino_acids',
    'fatty_acids',
    'nutrients',
    'units',
    'meals',
    'meal_items',
    'nutrition_plans',
    'water_goals',
    'water_intakes',
  ]) {
    const rows = await all<{ total: number }>(
      database,
      `select count(*) as total from "${table}"`,
    );

    console.log(`${table}: ${rows[0]?.total ?? 0} registro(s)`);
  }
}

async function resetSequence(table: string) {
  const tableIdentifier = `"${table.replace(/"/g, '""')}"`;
  const tableLiteral = tableIdentifier.replace(/'/g, "''");

  await prisma.$executeRawUnsafe(`
    SELECT setval(
      pg_get_serial_sequence('${tableLiteral}', 'id'),
      COALESCE(MAX("id"), 1),
      MAX("id") IS NOT NULL
    )
    FROM ${tableIdentifier}
  `);
}

async function migrateUsers(database: sqlite3.Database) {
  const rows = await readTable(database, 'users', 'id');

  await migrateRows('users', rows, async (row) => {
    const id = requiredString(row.id, 'users.id');
    const data = {
      email: requiredString(row.email, 'users.email'),
      name: nullableString(row.name),
      image: nullableString(row.image),
      googleId: nullableString(row.googleId),
      emailVerified: requiredBoolean(row.emailVerified),
      createdAt: requiredDate(row.createdAt, 'users.createdAt'),
      updatedAt: requiredDate(row.updatedAt, 'users.updatedAt'),
    };

    await prisma.user.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateCategories(database: sqlite3.Database) {
  const rows = await readTable(database, 'categories', 'id');

  await migrateRows('categories', rows, async (row) => {
    const id = requiredInt(row.id, 'categories.id');
    const data = {
      name: requiredString(row.name, 'categories.name'),
    };

    await prisma.category.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateFoods(database: sqlite3.Database) {
  const rows = await readTable(database, 'foods', 'id');

  await migrateRows('foods', rows, async (row) => {
    const id = requiredInt(row.id, 'foods.id');
    const data = {
      name: requiredString(row.name, 'foods.name'),
      categoryId: requiredInt(row.categoryId, 'foods.categoryId'),
    };

    await prisma.food.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateAminoAcids(database: sqlite3.Database) {
  const rows = await readTable(database, 'amino_acids', 'id');

  await migrateRows('amino_acids', rows, async (row) => {
    const id = requiredInt(row.id, 'amino_acids.id');
    const data = {
      foodId: requiredInt(row.foodId, 'amino_acids.foodId'),
      tryptophan: requiredNumber(row.tryptophan, 'amino_acids.tryptophan'),
      threonine: requiredNumber(row.threonine, 'amino_acids.threonine'),
      isoleucine: requiredNumber(row.isoleucine, 'amino_acids.isoleucine'),
      leucine: requiredNumber(row.leucine, 'amino_acids.leucine'),
      lysine: requiredNumber(row.lysine, 'amino_acids.lysine'),
      methionine: requiredNumber(row.methionine, 'amino_acids.methionine'),
      cystine: requiredNumber(row.cystine, 'amino_acids.cystine'),
      phenylalanine: requiredNumber(
        row.phenylalanine,
        'amino_acids.phenylalanine',
      ),
      tyrosine: requiredNumber(row.tyrosine, 'amino_acids.tyrosine'),
      valine: requiredNumber(row.valine, 'amino_acids.valine'),
      arginine: requiredNumber(row.arginine, 'amino_acids.arginine'),
      histidine: requiredNumber(row.histidine, 'amino_acids.histidine'),
      alanine: requiredNumber(row.alanine, 'amino_acids.alanine'),
      asparticAcid: requiredNumber(
        row.asparticAcid,
        'amino_acids.asparticAcid',
      ),
      glutamicAcid: requiredNumber(
        row.glutamicAcid,
        'amino_acids.glutamicAcid',
      ),
      glycine: requiredNumber(row.glycine, 'amino_acids.glycine'),
      proline: requiredNumber(row.proline, 'amino_acids.proline'),
      serine: requiredNumber(row.serine, 'amino_acids.serine'),
    };

    await prisma.aminoAcid.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateFattyAcids(database: sqlite3.Database) {
  const rows = await readTable(database, 'fatty_acids', 'foodId');

  await migrateRows('fatty_acids', rows, async (row) => {
    const foodId = requiredInt(row.foodId, 'fatty_acids.foodId');
    const data = {
      saturated: requiredNumber(row.saturated, 'fatty_acids.saturated'),
      monounsaturated: requiredNumber(
        row.monounsaturated,
        'fatty_acids.monounsaturated',
      ),
      polyunsaturated: requiredNumber(
        row.polyunsaturated,
        'fatty_acids.polyunsaturated',
      ),
      twelveZero: nullableNumber(row['12:0']),
      fourteenZero: nullableNumber(row['14:0']),
      fourteenOne: nullableNumber(row['14:1']),
      sixteenZero: nullableNumber(row['16:0']),
      sixteenOne: nullableNumber(row['16:1']),
      eighteenZero: nullableNumber(row['18:0']),
      eighteenOne: nullableNumber(row['18:1']),
      eighteenOneT: nullableNumber(row['18:1t']),
      eighteenTwoN6: nullableNumber(row['18:2n6']),
      eighteenTwoT: nullableNumber(row['18:2t']),
      eighteenThreeN3: nullableNumber(row['18:3n3']),
      twentyZero: nullableNumber(row['20:0']),
      twentyOne: nullableNumber(row['20:1']),
      twentyFour: nullableNumber(row['20:4']),
      twentyFive: nullableNumber(row['20:5']),
      twentyTwoZero: nullableNumber(row['22:0']),
      twentyTwoFive: nullableNumber(row['22:5']),
      twentyTwoSix: nullableNumber(row['22:6']),
      twentyFourZero: nullableNumber(row['24:0']),
    };

    await prisma.fattyAcid.upsert({
      where: { foodId },
      create: { foodId, ...data },
      update: data,
    });
  });
}

async function migrateNutrients(database: sqlite3.Database) {
  const rows = await readTable(database, 'nutrients', 'id');

  await migrateRows('nutrients', rows, async (row) => {
    const id = requiredInt(row.id, 'nutrients.id');
    const data = {
      foodId: requiredInt(row.foodId, 'nutrients.foodId'),
      moisture: nullableNumber(row.moisture),
      kcal: nullableNumber(row.kcal),
      kJ: nullableNumber(row.kJ),
      protein: nullableNumber(row.protein),
      lipids: nullableNumber(row.lipids),
      cholesterol: nullableNumber(row.cholesterol),
      carbohydrates: nullableNumber(row.carbohydrates),
      dietaryFiber: nullableNumber(row.dietaryFiber),
      ash: nullableNumber(row.ash),
      calcium: nullableNumber(row.calcium),
      magnesium: nullableNumber(row.magnesium),
      manganese: nullableNumber(row.manganese),
      phosphorus: nullableNumber(row.phosphorus),
      iron: nullableNumber(row.iron),
      sodium: nullableNumber(row.sodium),
      potassium: nullableNumber(row.potassium),
      copper: nullableNumber(row.copper),
      zinc: nullableNumber(row.zinc),
      retinol: nullableNumber(row.retinol),
      re: nullableNumber(row.re),
      rae: nullableNumber(row.rae),
      thiamin: nullableNumber(row.thiamin),
      riboflavin: nullableNumber(row.riboflavin),
      pyridoxine: nullableNumber(row.pyridoxine),
      niacin: nullableNumber(row.niacin),
      vitaminC: nullableNumber(row.vitaminC),
    };

    await prisma.nutrient.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateUnits(database: sqlite3.Database) {
  const rows = await readTable(database, 'units', 'id');

  await migrateRows('units', rows, async (row) => {
    const id = requiredInt(row.id, 'units.id');
    const data = {
      fieldName: requiredString(row.fieldName, 'units.fieldName'),
      unit: requiredString(row.unit, 'units.unit'),
      labelPt: requiredString(row.labelPt, 'units.labelPt'),
      infoodsTagname: nullableString(row.infoodsTagname),
      systematicName: nullableString(row.systematicName),
      commonName: nullableString(row.commonName),
    };

    await prisma.unit.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateMeals(database: sqlite3.Database) {
  const rows = await readTable(database, 'meals', 'id');

  await migrateRows('meals', rows, async (row) => {
    const id = requiredInt(row.id, 'meals.id');
    const data = {
      userId: requiredString(row.userId, 'meals.userId'),
      name: requiredString(row.name, 'meals.name'),
      mealTime: requiredDate(row.mealTime, 'meals.mealTime'),
      createdAt: requiredDate(row.createdAt, 'meals.createdAt'),
      updatedAt: requiredDate(row.updatedAt, 'meals.updatedAt'),
    };

    await prisma.meal.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateMealItems(database: sqlite3.Database) {
  const rows = await readTable(database, 'meal_items', 'id');

  await migrateRows('meal_items', rows, async (row) => {
    const id = requiredInt(row.id, 'meal_items.id');
    const data = {
      mealId: requiredInt(row.mealId, 'meal_items.mealId'),
      foodId: requiredInt(row.foodId, 'meal_items.foodId'),
      quantity: requiredNumber(row.quantity, 'meal_items.quantity'),
      createdAt: requiredDate(row.createdAt, 'meal_items.createdAt'),
    };

    await prisma.mealItem.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateNutritionPlans(database: sqlite3.Database) {
  const rows = await readTable(database, 'nutrition_plans', 'id');

  await migrateRows('nutrition_plans', rows, async (row) => {
    const id = requiredString(row.id, 'nutrition_plans.id');
    const data = {
      userId: requiredString(row.userId, 'nutrition_plans.userId'),
      isActive: requiredBoolean(row.isActive),
      startDate: requiredDate(row.startDate, 'nutrition_plans.startDate'),
      endDate: nullableDate(row.endDate, 'nutrition_plans.endDate'),
      weight: requiredNumber(row.weight, 'nutrition_plans.weight'),
      height: requiredNumber(row.height, 'nutrition_plans.height'),
      age: requiredInt(row.age, 'nutrition_plans.age'),
      gender: requiredString(row.gender, 'nutrition_plans.gender'),
      activityLevel: requiredString(
        row.activityLevel,
        'nutrition_plans.activityLevel',
      ),
      goal: requiredString(row.goal, 'nutrition_plans.goal'),
      basalMetabolicRate: requiredNumber(
        row.basalMetabolicRate,
        'nutrition_plans.basalMetabolicRate',
      ),
      totalDailyEnergy: requiredNumber(
        row.totalDailyEnergy,
        'nutrition_plans.totalDailyEnergy',
      ),
      targetCalories: requiredNumber(
        row.targetCalories,
        'nutrition_plans.targetCalories',
      ),
      proteinGrams: requiredNumber(
        row.proteinGrams,
        'nutrition_plans.proteinGrams',
      ),
      carbohydrateGrams: requiredNumber(
        row.carbohydrateGrams,
        'nutrition_plans.carbohydrateGrams',
      ),
      fatGrams: requiredNumber(row.fatGrams, 'nutrition_plans.fatGrams'),
      proteinPercent: requiredNumber(
        row.proteinPercent,
        'nutrition_plans.proteinPercent',
      ),
      carbohydratePercent: requiredNumber(
        row.carbohydratePercent,
        'nutrition_plans.carbohydratePercent',
      ),
      fatPercent: requiredNumber(row.fatPercent, 'nutrition_plans.fatPercent'),
      createdAt: requiredDate(row.createdAt, 'nutrition_plans.createdAt'),
      updatedAt: requiredDate(row.updatedAt, 'nutrition_plans.updatedAt'),
    };

    await prisma.nutritionPlan.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateWaterGoals(database: sqlite3.Database) {
  const rows = await readTable(database, 'water_goals', 'id');

  await migrateRows('water_goals', rows, async (row) => {
    const id = requiredString(row.id, 'water_goals.id');
    const data = {
      nutritionPlanId: requiredString(
        row.nutritionPlanId,
        'water_goals.nutritionPlanId',
      ),
      dailyGoalMl: requiredNumber(row.dailyGoalMl, 'water_goals.dailyGoalMl'),
      createdAt: requiredDate(row.createdAt, 'water_goals.createdAt'),
      updatedAt: requiredDate(row.updatedAt, 'water_goals.updatedAt'),
    };

    await prisma.waterGoal.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function migrateWaterIntakes(database: sqlite3.Database) {
  const rows = await readTable(database, 'water_intakes', 'id');

  await migrateRows('water_intakes', rows, async (row) => {
    const id = requiredString(row.id, 'water_intakes.id');
    const data = {
      waterGoalId: requiredString(row.waterGoalId, 'water_intakes.waterGoalId'),
      amountMl: requiredNumber(row.amountMl, 'water_intakes.amountMl'),
      recordedAt: requiredDate(row.recordedAt, 'water_intakes.recordedAt'),
    };

    await prisma.waterIntake.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  });
}

async function main() {
  loadEnvFile(resolve(process.cwd(), '.env'));

  const dryRun = process.argv.includes('--dry-run');
  const sqlitePathArg = process.argv.slice(2).find((arg) => !arg.startsWith('--'));

  if (!dryRun && !process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL nao esta definida no ambiente ou no .env');
  }

  const sqlitePath = resolve(process.cwd(), sqlitePathArg ?? 'prisma/taco.db');

  if (!existsSync(sqlitePath)) {
    throw new Error(`Arquivo SQLite nao encontrado: ${sqlitePath}`);
  }

  const database = openSqliteDatabase(sqlitePath);

  try {
    console.log(`Lendo dados de ${sqlitePath}`);

    if (dryRun) {
      await printTableCounts(database);
      console.log('Dry run concluido. Nenhum dado foi enviado ao Postgres.');
      return;
    }

    await migrateUsers(database);
    await migrateCategories(database);
    await migrateFoods(database);
    await migrateAminoAcids(database);
    await migrateFattyAcids(database);
    await migrateNutrients(database);
    await migrateUnits(database);
    await migrateMeals(database);
    await migrateMealItems(database);
    await migrateNutritionPlans(database);
    await migrateWaterGoals(database);
    await migrateWaterIntakes(database);

    for (const table of [
      'categories',
      'foods',
      'amino_acids',
      'nutrients',
      'units',
      'meals',
      'meal_items',
    ]) {
      await resetSequence(table);
    }

    console.log('Sequences do Postgres atualizadas');
    console.log('Migracao concluida');
  } finally {
    await close(database);
    await prisma.$disconnect();
  }
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
