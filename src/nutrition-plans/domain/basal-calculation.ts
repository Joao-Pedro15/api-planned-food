export type Gender = 'male' | 'female';
export type ActivityLevel = 'low' | 'moderate' | 'high';
export type Goal = 'lose' | 'maintain' | 'gain';

export interface BasalCalculationInput {
  weight: number; // kg
  height: number; // cm
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  goal: Goal;
}

export interface BasalCalculationResult {
  basalMetabolicRate: number; // TMB
  totalDailyEnergy: number; // TDEE
  targetCalories: number; // After goal adjustment
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
  proteinPercent: number;
  carbohydratePercent: number;
  fatPercent: number;
}

const ACTIVITY_MULTIPLIERS = {
  low: 1.2,
  moderate: 1.55,
  high: 1.725,
} as const;

const GOAL_ADJUSTMENTS = {
  lose: 0.80, // -20% deficit
  maintain: 1.0,
  gain: 1.15, // +15% surplus
} as const;

const MACRO_CALORIES_PER_GRAM = {
  protein: 4,
  carbohydrate: 4,
  fat: 9,
};

export function calculateBMR(weight: number, height: number, age: number, gender: Gender): number {
  // Mifflin-St Jeor formula
  const baseBMR = (10 * weight) + (6.25 * height) - (5 * age);
  return gender === 'male' ? baseBMR + 5 : baseBMR - 161;
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * ACTIVITY_MULTIPLIERS[activityLevel];
}

export function calculateTargetCalories(tdee: number, goal: Goal): number {
  return tdee * GOAL_ADJUSTMENTS[goal];
}

export function calculateMacros(
  targetCalories: number,
  weight: number,
): {
  proteinGrams: number;
  carbohydrateGrams: number;
  fatGrams: number;
  proteinPercent: number;
  carbohydratePercent: number;
  fatPercent: number;
} {
  // Protein: 1.8g per kg of body weight (intermediate value for muscle gain/fat loss)
  const proteinGrams = weight * 1.8;
  const proteinCalories = proteinGrams * MACRO_CALORIES_PER_GRAM.protein;

  // Fat: 25% of total calories
  const fatCalories = targetCalories * 0.25;
  const fatGrams = fatCalories / MACRO_CALORIES_PER_GRAM.fat;

  // Carbs: remaining calories
  const carbohydrateCalories = targetCalories - proteinCalories - fatCalories;
  const carbohydrateGrams = carbohydrateCalories / MACRO_CALORIES_PER_GRAM.carbohydrate;

  // Calculate percentages
  const totalMacroCalories = (proteinGrams * 4) + (carbohydrateGrams * 4) + (fatGrams * 9);

  return {
    proteinGrams: Math.round(proteinGrams * 10) / 10,
    carbohydrateGrams: Math.round(carbohydrateGrams * 10) / 10,
    fatGrams: Math.round(fatGrams * 10) / 10,
    proteinPercent: Math.round(((proteinGrams * 4) / targetCalories) * 100),
    carbohydratePercent: Math.round(((carbohydrateGrams * 4) / targetCalories) * 100),
    fatPercent: Math.round(((fatGrams * 9) / targetCalories) * 100),
  };
}

export function calculateBasal(input: BasalCalculationInput): BasalCalculationResult {
  const bmr = calculateBMR(input.weight, input.height, input.age, input.gender);
  const tdee = calculateTDEE(bmr, input.activityLevel);
  const targetCalories = calculateTargetCalories(tdee, input.goal);

  const macros = calculateMacros(targetCalories, input.weight);

  return {
    basalMetabolicRate: Math.round(bmr),
    totalDailyEnergy: Math.round(tdee),
    targetCalories: Math.round(targetCalories),
    ...macros,
  };
}