import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const createWaterIntakeSchema = z.object({
  amountMl: z.number().positive().min(50).max(5000),
});

export class CreateWaterIntakeDto extends createZodDto(createWaterIntakeSchema) {
  @ApiProperty({ example: 200 })
  amountMl!: number;
}

export class WaterIntakeResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  amountMl!: number;

  @ApiProperty()
  recordedAt!: Date;
}

export class WaterGoalResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  nutritionPlanId!: string;

  @ApiProperty()
  dailyGoalMl!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  intakes!: WaterIntakeResponseDto[];
}

export class DailyWaterSummaryDto {
  @ApiProperty()
  goalMl!: number;

  @ApiProperty()
  consumedMl!: number;

  @ApiProperty()
  progressPercent!: number;

  @ApiProperty()
  remainingMl!: number;

  @ApiProperty()
  intakes!: WaterIntakeResponseDto[];
}

export class WaterHistoryDto {
  @ApiProperty()
  date!: string;

  @ApiProperty()
  goalMl!: number;

  @ApiProperty()
  consumedMl!: number;

  @ApiProperty()
  progressPercent!: number;
}
