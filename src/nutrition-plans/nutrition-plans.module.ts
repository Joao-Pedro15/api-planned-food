import { Module } from '@nestjs/common';
import { NutritionPlansController } from './nutrition-plans.controller';
import { NutritionPlansService } from './nutrition-plans.service';
import { NutritionPlansRepository } from 'src/database/repositories/nutrition-plans.repository';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  controllers: [NutritionPlansController],
  providers: [NutritionPlansService, NutritionPlansRepository, PrismaService],
  exports: [NutritionPlansService],
})
export class NutritionPlansModule { }