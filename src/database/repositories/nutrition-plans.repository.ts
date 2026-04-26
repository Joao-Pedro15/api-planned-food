import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class NutritionPlansRepository {
  constructor(private readonly prisma: PrismaService) { }

  async create(userId: string, data: Prisma.NutritionPlanCreateWithoutUserInput) {
    console.log({ userId })
    return await this.prisma.nutritionPlan.create({
      data: {
        ...data,
        user: { connect: { id: userId } },
      },
    });
  }

  async findActiveByUserId(userId: string) {
    return await this.prisma.nutritionPlan.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllByUserId(userId: string) {
    return await this.prisma.nutritionPlan.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deactivateCurrent(userId: string) {
    return await this.prisma.nutritionPlan.updateMany({
      where: { userId, isActive: true },
      data: {
        isActive: false,
        endDate: new Date(),
      },
    });
  }
}