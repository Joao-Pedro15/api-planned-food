import { Module } from '@nestjs/common';
import { FoodsModule } from 'src/foods/foods.module';
import { AuthModule } from 'src/auth/auth.module';
import { MealsModule } from 'src/meals/meals.module';
import { ZodValidationPipe } from 'nestjs-zod';
import { APP_PIPE } from '@nestjs/core';

@Module({
  imports: [FoodsModule, AuthModule, MealsModule],
  providers: [{ provide: APP_PIPE, useClass: ZodValidationPipe }],
})
export class AppModule {}
