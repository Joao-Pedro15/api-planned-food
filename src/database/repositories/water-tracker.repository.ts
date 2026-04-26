import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class WaterTrackerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findWaterGoalByNutritionPlanId(nutritionPlanId: string) {
    return await this.prisma.waterGoal.findUnique({
      where: { nutritionPlanId },
      include: {
        intakes: {
          orderBy: { recordedAt: 'desc' },
        },
      },
    });
  }

  async findWaterGoalByUserId(userId: string) {
    return await this.prisma.waterGoal.findFirst({
      where: {
        nutritionPlan: {
          userId,
          isActive: true,
        },
      },
      include: {
        intakes: {
          orderBy: { recordedAt: 'desc' },
        },
      },
    });
  }

  async createWaterGoal(nutritionPlanId: string, dailyGoalMl: number) {
    return await this.prisma.waterGoal.create({
      data: {
        nutritionPlanId,
        dailyGoalMl,
      },
      include: {
        intakes: true,
      },
    });
  }

  async updateWaterGoal(id: string, dailyGoalMl: number) {
    return await this.prisma.waterGoal.update({
      where: { id },
      data: { dailyGoalMl },
      include: {
        intakes: true,
      },
    });
  }

  async createWaterIntake(waterGoalId: string, amountMl: number) {
    return await this.prisma.waterIntake.create({
      data: {
        waterGoalId,
        amountMl,
      },
    });
  }

  async deleteWaterIntake(id: string) {
    return await this.prisma.waterIntake.delete({
      where: { id },
    });
  }

  async findIntakesByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date,
  ) {
    return await this.prisma.waterIntake.findMany({
      where: {
        waterGoal: {
          nutritionPlan: {
            userId,
          },
        },
        recordedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { recordedAt: 'desc' },
      include: {
        waterGoal: true,
      },
    });
  }

  async findOrCreateWaterGoalForUser(userId: string, dailyGoalMl: number) {
    const existing = await this.findWaterGoalByUserId(userId);
    if (existing) {
      return existing;
    }

    const activePlan = await this.prisma.nutritionPlan.findFirst({
      where: { userId, isActive: true },
    });

    if (!activePlan) {
      return null;
    }

    return await this.createWaterGoal(activePlan.id, dailyGoalMl);
  }
}
