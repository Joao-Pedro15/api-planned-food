import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { WaterTrackerRepository } from 'src/database/repositories/water-tracker.repository';
import { NutritionPlansRepository } from 'src/database/repositories/nutrition-plans.repository';
import { calculateDailyWater } from './domain/water-calculation';
import { CreateWaterIntakeDto, DailyWaterSummaryDto, WaterHistoryDto } from './dto/schemas/water-tracker.dto';

@Injectable()
export class WaterTrackerService {
  constructor(
    private readonly waterTrackerRepository: WaterTrackerRepository,
    private readonly nutritionPlansRepository: NutritionPlansRepository,
  ) {}

  async getOrCreateWaterGoal(userId: string) {
    const activePlan = await this.nutritionPlansRepository.findActiveByUserId(userId);
    if (!activePlan) {
      throw new NotFoundException('Nenhum plano nutricional ativo. Calcule suas metas primeiro.');
    }

    let waterGoal = await this.waterTrackerRepository.findWaterGoalByNutritionPlanId(activePlan.id);

    if (!waterGoal) {
      const calculation = calculateDailyWater({
        weight: activePlan.weight,
        gender: activePlan.gender as 'male' | 'female',
      });
      waterGoal = await this.waterTrackerRepository.createWaterGoal(
        activePlan.id,
        calculation.dailyGoalMl,
      );
    }

    return waterGoal;
  }

  async getDailySummary(userId: string, date: string): Promise<DailyWaterSummaryDto> {
    const waterGoal = await this.waterTrackerRepository.findWaterGoalByUserId(userId);

    if (!waterGoal) {
      return {
        goalMl: 0,
        consumedMl: 0,
        progressPercent: 0,
        remainingMl: 0,
        intakes: [],
      };
    }

    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');

    const intakes = waterGoal.intakes.filter(
      (intake) => intake.recordedAt >= startOfDay && intake.recordedAt <= endOfDay,
    );

    const consumedMl = intakes.reduce((sum, intake) => sum + intake.amountMl, 0);
    const progressPercent = waterGoal.dailyGoalMl > 0
      ? Math.round((consumedMl / waterGoal.dailyGoalMl) * 100)
      : 0;

    return {
      goalMl: waterGoal.dailyGoalMl,
      consumedMl,
      progressPercent: Math.min(progressPercent, 100),
      remainingMl: Math.max(0, waterGoal.dailyGoalMl - consumedMl),
      intakes: intakes.sort((a, b) => b.recordedAt.getTime() - a.recordedAt.getTime()),
    };
  }

  async addIntake(userId: string, dto: CreateWaterIntakeDto) {
    const waterGoal = await this.waterTrackerRepository.findWaterGoalByUserId(userId);

    if (!waterGoal) {
      throw new NotFoundException('Meta de água não encontrada. Calcule suas metas primeiro.');
    }

    const intake = await this.waterTrackerRepository.createWaterIntake(
      waterGoal.id,
      dto.amountMl,
    );

    return intake;
  }

  async deleteIntake(userId: string, intakeId: string) {
    const waterGoal = await this.waterTrackerRepository.findWaterGoalByUserId(userId);

    if (!waterGoal) {
      throw new NotFoundException('Meta de água não encontrada.');
    }

    const intake = waterGoal.intakes.find((i) => i.id === intakeId);
    if (!intake) {
      throw new NotFoundException('Registro de consumo não encontrado.');
    }

    return await this.waterTrackerRepository.deleteWaterIntake(intakeId);
  }

  async getHistory(userId: string, startDate: string, endDate: string): Promise<WaterHistoryDto[]> {
    const start = new Date(startDate + 'T00:00:00.000Z');
    const end = new Date(endDate + 'T23:59:59.999Z');

    const waterGoal = await this.waterTrackerRepository.findWaterGoalByUserId(userId);

    if (!waterGoal) {
      return [];
    }

    const allIntakes = await this.waterTrackerRepository.findIntakesByDateRange(
      userId,
      start,
      end,
    );

    const dailyData = new Map<string, { consumedMl: number; goalMl: number }>();

    for (const intake of allIntakes) {
      const dateKey = intake.recordedAt.toISOString().split('T')[0];
      const existing = dailyData.get(dateKey) || { consumedMl: 0, goalMl: waterGoal.dailyGoalMl };
      existing.consumedMl += intake.amountMl;
      dailyData.set(dateKey, existing);
    }

    const history: WaterHistoryDto[] = [];
    const current = new Date(start);

    while (current <= end) {
      const dateKey = current.toISOString().split('T')[0];
      const dayData = dailyData.get(dateKey) || { consumedMl: 0, goalMl: waterGoal.dailyGoalMl };

      history.push({
        date: dateKey,
        goalMl: dayData.goalMl,
        consumedMl: dayData.consumedMl,
        progressPercent: dayData.goalMl > 0
          ? Math.round((dayData.consumedMl / dayData.goalMl) * 100)
          : 0,
      });

      current.setDate(current.getDate() + 1);
    }

    return history;
  }
}
