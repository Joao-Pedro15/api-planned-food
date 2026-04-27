import { Injectable, NotFoundException } from '@nestjs/common';
import { NutritionPlansRepository } from 'src/database/repositories/nutrition-plans.repository';
import { WaterTrackerRepository } from 'src/database/repositories/water-tracker.repository';
import { CreateNutritionPlanDto } from './dto/schemas/create-nutrition-plan.dto';
import { calculateBasal, BasalCalculationInput } from './domain/basal-calculation';
import { calculateDailyWater, WaterCalculationInput } from 'src/water-tracker/domain/water-calculation';

@Injectable()
export class NutritionPlansService {
  constructor(
    private readonly nutritionPlansRepository: NutritionPlansRepository,
    private readonly waterTrackerRepository: WaterTrackerRepository,
  ) {}

  async create(userId: string, dto: CreateNutritionPlanDto) {
    // Check if there's already an active plan
    const existingPlan = await this.nutritionPlansRepository.findActiveByUserId(userId);
    if (existingPlan) {
      // Deactivate the current plan
      await this.nutritionPlansRepository.deactivateCurrent(userId);
    }

    // Calculate basal metrics
    const input: BasalCalculationInput = {
      weight: dto.weight,
      height: dto.height,
      age: dto.age,
      gender: dto.gender,
      activityLevel: dto.activityLevel,
      goal: dto.goal,
    };
    const calculation = calculateBasal(input);

    // Create new plan with calculated values
    const plan = await this.nutritionPlansRepository.create(userId, {
      isActive: true,
      weight: dto.weight,
      height: dto.height,
      age: dto.age,
      gender: dto.gender,
      activityLevel: dto.activityLevel,
      goal: dto.goal,
      basalMetabolicRate: calculation.basalMetabolicRate,
      totalDailyEnergy: calculation.totalDailyEnergy,
      targetCalories: calculation.targetCalories,
      proteinGrams: calculation.proteinGrams,
      carbohydrateGrams: calculation.carbohydrateGrams,
      fatGrams: calculation.fatGrams,
      proteinPercent: calculation.proteinPercent,
      carbohydratePercent: calculation.carbohydratePercent,
      fatPercent: calculation.fatPercent,
    });

    // Create water goal based on weight and gender
    const waterInput: WaterCalculationInput = {
      weight: dto.weight,
      gender: dto.gender,
    };
    const waterCalculation = calculateDailyWater(waterInput);
    await this.waterTrackerRepository.createWaterGoal(plan.id, waterCalculation.dailyGoalMl);

    return plan;
  }

  async getActivePlan(userId: string) {
    const plan = await this.nutritionPlansRepository.findActiveByUserId(userId);
    if (!plan) {
      throw new NotFoundException('Nenhum plano nutricional ativo encontrado');
    }
    return plan;
  }

  async getHistory(userId: string) {
    return await this.nutritionPlansRepository.findAllByUserId(userId);
  }

  async hasActivePlan(userId: string): Promise<boolean> {
    const plan = await this.nutritionPlansRepository.findActiveByUserId(userId);
    return !!plan;
  }
}