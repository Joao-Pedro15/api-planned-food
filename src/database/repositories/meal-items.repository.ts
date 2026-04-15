import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class MealItemsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(mealId: number, data: Prisma.MealItemCreateWithoutMealInput) {
    return await this.prisma.mealItem.create({
      data: {
        ...data,
        meal: { connect: { id: mealId } },
      },
      include: { food: { include: { nutrients: true } } },
    });
  }

  async findById(itemId: number, mealId: number) {
    return await this.prisma.mealItem.findFirst({
      where: { id: itemId, mealId },
      include: { food: { include: { nutrients: true } } },
    });
  }

  async update(itemId: number, data: Prisma.MealItemUpdateInput) {
    return await this.prisma.mealItem.update({
      where: { id: itemId },
      data,
      include: { food: { include: { nutrients: true } } },
    });
  }

  async delete(itemId: number) {
    return await this.prisma.mealItem.delete({
      where: { id: itemId },
    });
  }
}
