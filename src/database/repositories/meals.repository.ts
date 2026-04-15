import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '@prisma/client';
import { QueryMealsDto } from 'src/meals/dto/schemas/query-meals.dto';

@Injectable()
export class MealsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, data: Prisma.MealCreateWithoutUserInput) {
    return await this.prisma.meal.create({
      data: {
        ...data,
        user: { connect: { id: userId } },
      },
      include: { items: { include: { food: { include: { nutrients: true } } } } },
    });
  }

  async findByUserId(userId: string, query: QueryMealsDto) {
    const where: Prisma.MealWhereInput = { userId };

    if (query.date) {
      const start = new Date(query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      where.mealTime = { gte: start, lt: end };
    } else if (query.startDate || query.endDate) {
      where.mealTime = {};
      if (query.startDate) {
        const start = new Date(query.startDate);
        start.setHours(0, 0, 0, 0);
        where.mealTime.gte = start;
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        end.setDate(end.getDate() + 1);
        end.setHours(0, 0, 0, 0);
        where.mealTime.lt = end;
      }
    }

    return await this.prisma.meal.findMany({
      where,
      include: { items: { include: { food: { include: { nutrients: true } } } } },
      orderBy: { mealTime: 'asc' },
    });
  }

  async findById(id: number, userId: string) {
    return await this.prisma.meal.findFirst({
      where: { id, userId },
      include: { items: { include: { food: { include: { nutrients: true } } } } },
    });
  }

  async update(id: number, userId: string, data: Prisma.MealUpdateInput) {
    return await this.prisma.meal.update({
      where: { id, userId },
      data,
      include: { items: { include: { food: { include: { nutrients: true } } } } },
    });
  }

  async delete(id: number, userId: string) {
    return await this.prisma.meal.delete({
      where: { id, userId },
    });
  }
}
