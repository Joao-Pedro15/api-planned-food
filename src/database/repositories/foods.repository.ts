import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Food, Prisma } from '@prisma/client';
import {
  CategoriesEnum,
  GetFoodsQueryDto,
} from 'src/foods/dto/schemas/get-foods.dto';

@Injectable()
export class FoodsRepository {
  constructor(private readonly prisma: PrismaService) { }

  async get(query: GetFoodsQueryDto): Promise<Food[]> {
    const params: Prisma.FoodFindManyArgs = { where: {} };

    if (query.pageSize) {
      params.take = query.pageSize;
    }
    if (query.page) {
      params.skip = (query.page - 1) * query.pageSize;
    }

    if (query.name) {
      params.where.name = { contains: query.name };
    }

    if (query.category) {
      params.where.category = CategoriesEnum[query.category];
    }

    const select: Prisma.FoodSelect = {
      id: true,
      name: true,
      nutrients: {
        select: {
          carbohydrates: true,
          protein: true,
          kcal: true,
          lipids: true
        }
      },
      category: { select: { name: true } },
    };
    params.select = select;
    return await this.prisma.food.findMany(params);
  }

  async getById(id: number) {
    return await this.prisma.food.findUnique({
      where: { id },
      include: {
        category: true,
        nutrients: true
      }
    })
  }

}
