import { Module } from '@nestjs/common';
import { WaterTrackerController } from './water-tracker.controller';
import { WaterTrackerService } from './water-tracker.service';
import { WaterTrackerRepository } from 'src/database/repositories/water-tracker.repository';
import { NutritionPlansRepository } from 'src/database/repositories/nutrition-plans.repository';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  controllers: [WaterTrackerController],
  providers: [
    WaterTrackerService,
    WaterTrackerRepository,
    NutritionPlansRepository,
    PrismaService,
  ],
  exports: [WaterTrackerService],
})
export class WaterTrackerModule {}
