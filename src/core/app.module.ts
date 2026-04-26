import { Module } from '@nestjs/common';
import { FoodsModule } from 'src/foods/foods.module';
import { AuthModule } from 'src/auth/auth.module';
import { MealsModule } from 'src/meals/meals.module';
import { NutritionPlansModule } from 'src/nutrition-plans/nutrition-plans.module';
import { WaterTrackerModule } from 'src/water-tracker/water-tracker.module';
import { ZodValidationPipe } from 'nestjs-zod';
import { APP_PIPE } from '@nestjs/core';

@Module({
  imports: [FoodsModule, AuthModule, MealsModule, NutritionPlansModule, WaterTrackerModule],
  providers: [{ provide: APP_PIPE, useClass: ZodValidationPipe }],
})
export class AppModule {}
