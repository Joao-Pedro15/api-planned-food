import { Module } from '@nestjs/common';
import { MealsController } from './meals.controller';
import { MealsService } from './meals.service';
import { MealsRepository } from 'src/database/repositories/meals.repository';
import { MealItemsRepository } from 'src/database/repositories/meal-items.repository';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  controllers: [MealsController],
  providers: [MealsService, MealsRepository, MealItemsRepository, PrismaService],
})
export class MealsModule {}
