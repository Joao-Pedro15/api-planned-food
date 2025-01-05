import { Module } from '@nestjs/common';
import { FoodsController } from './foods.controller';
import { FoodsRepository } from 'src/database/repositories/foods.repository';
import { FoodsService } from './foods.service';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  controllers: [FoodsController],
  providers: [FoodsRepository, FoodsService, PrismaService],
})
export class FoodsModule {}
