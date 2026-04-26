import { Injectable, NotFoundException } from '@nestjs/common';
import { MealsRepository } from 'src/database/repositories/meals.repository';
import { MealItemsRepository } from 'src/database/repositories/meal-items.repository';
import { CreateMealDto } from './dto/schemas/create-meal.dto';
import { UpdateMealDto } from './dto/schemas/update-meal.dto';
import { CreateMealItemDto, UpdateMealItemDto } from './dto/schemas/create-meal-item.dto';
import { QueryMealsDto } from './dto/schemas/query-meals.dto';
import { parseMealTime } from 'src/common/utils/date.utils';

export interface NutrientSummary {
  calories: number;
  protein: number;
  carbohydrates: number;
  lipids: number;
}

@Injectable()
export class MealsService {
  constructor(
    private readonly mealsRepository: MealsRepository,
    private readonly mealItemsRepository: MealItemsRepository,
  ) {}

  async create(userId: string, dto: CreateMealDto) {
    return await this.mealsRepository.create(userId, {
      name: dto.name,
      mealTime: parseMealTime(dto.mealTime.toISOString()),
    });
  }

  async findAll(userId: string, query: QueryMealsDto) {
    return await this.mealsRepository.findByUserId(userId, query);
  }

  async findOne(userId: string, id: number) {
    const meal = await this.mealsRepository.findById(id, userId);
    if (!meal) throw new NotFoundException('Refeição não encontrada');
    return meal;
  }

  async update(userId: string, id: number, dto: UpdateMealDto) {
    await this.findOne(userId, id);
    return await this.mealsRepository.update(id, userId, {
      ...(dto.name && { name: dto.name }),
      ...(dto.mealTime && { mealTime: dto.mealTime }),
    });
  }

  async delete(userId: string, id: number) {
    await this.findOne(userId, id);
    return await this.mealsRepository.delete(id, userId);
  }

  async addItem(userId: string, mealId: number, dto: CreateMealItemDto) {
    await this.findOne(userId, mealId);
    return await this.mealItemsRepository.create(mealId, {
      food: { connect: { id: dto.foodId } },
      quantity: dto.quantity,
    });
  }

  async updateItem(userId: string, mealId: number, itemId: number, dto: UpdateMealItemDto) {
    await this.findOne(userId, mealId);
    const item = await this.mealItemsRepository.findById(itemId, mealId);
    if (!item) throw new NotFoundException('Item não encontrado nesta refeição');
    return await this.mealItemsRepository.update(itemId, { quantity: dto.quantity });
  }

  async deleteItem(userId: string, mealId: number, itemId: number) {
    await this.findOne(userId, mealId);
    const item = await this.mealItemsRepository.findById(itemId, mealId);
    if (!item) throw new NotFoundException('Item não encontrado nesta refeição');
    return await this.mealItemsRepository.delete(itemId);
  }

  async getMealNutrition(userId: string, mealId: number) {
    const meal = await this.findOne(userId, mealId);
    const summary = this.calculateNutrition(meal.items);
    return summary;
  }

  async getDailySummary(userId: string, date: Date) {
    const meals = await this.mealsRepository.findByUserId(userId, { date });

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbohydrates = 0;
    let totalLipids = 0;

    const mealsSummary = meals.map((meal) => {
      const nutrition = this.calculateNutrition(meal.items);
      totalCalories += nutrition.calories;
      totalProtein += nutrition.protein;
      totalCarbohydrates += nutrition.carbohydrates;
      totalLipids += nutrition.lipids;

      return {
        id: meal.id,
        name: meal.name,
        mealTime: meal.mealTime,
        ...nutrition,
      };
    });

    return {
      date: date.toISOString().split('T')[0],
      calories: Math.round(totalCalories * 100) / 100,
      protein: Math.round(totalProtein * 100) / 100,
      carbohydrates: Math.round(totalCarbohydrates * 100) / 100,
      lipids: Math.round(totalLipids * 100) / 100,
      meals: mealsSummary,
    };
  }

  private calculateNutrition(
    items: Array<{
      quantity: number;
      food: { nutrients: { kcal: number | null; protein: number | null; carbohydrates: number | null; lipids: number | null } | null } | null;
    }>,
  ): NutrientSummary {
    let calories = 0;
    let protein = 0;
    let carbohydrates = 0;
    let lipids = 0;

    for (const item of items) {
      const nutrients = item.food?.nutrients;
      if (!nutrients) continue;

      const ratio = item.quantity / 100;
      calories += (nutrients.kcal ?? 0) * ratio;
      protein += (nutrients.protein ?? 0) * ratio;
      carbohydrates += (nutrients.carbohydrates ?? 0) * ratio;
      lipids += (nutrients.lipids ?? 0) * ratio;
    }

    return {
      calories: Math.round(calories * 100) / 100,
      protein: Math.round(protein * 100) / 100,
      carbohydrates: Math.round(carbohydrates * 100) / 100,
      lipids: Math.round(lipids * 100) / 100,
    };
  }
}
