import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const createNutritionPlanSchema = z.object({
  weight: z.number().positive().min(20).max(300),
  height: z.number().positive().min(100).max(250),
  age: z.number().int().positive().min(15).max(120),
  gender: z.enum(['male', 'female']),
  activityLevel: z.enum(['low', 'moderate', 'high']),
  goal: z.enum(['lose', 'maintain', 'gain']),
});

export class CreateNutritionPlanDto extends createZodDto(createNutritionPlanSchema) {
  @ApiProperty({ example: 75 })
  weight!: number;

  @ApiProperty({ example: 175 })
  height!: number;

  @ApiProperty({ example: 30 })
  age!: number;

  @ApiProperty({ example: 'male' })
  gender!: 'male' | 'female';

  @ApiProperty({ example: 'moderate' })
  activityLevel!: 'low' | 'moderate' | 'high';

  @ApiProperty({ example: 'lose' })
  goal!: 'lose' | 'maintain' | 'gain';
}

export class NutritionPlanResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty()
  startDate!: Date;

  @ApiProperty()
  endDate!: Date | null;

  @ApiProperty()
  weight!: number;

  @ApiProperty()
  height!: number;

  @ApiProperty()
  age!: number;

  @ApiProperty()
  gender!: string;

  @ApiProperty()
  activityLevel!: string;

  @ApiProperty()
  goal!: string;

  @ApiProperty()
  basalMetabolicRate!: number;

  @ApiProperty()
  totalDailyEnergy!: number;

  @ApiProperty()
  targetCalories!: number;

  @ApiProperty()
  proteinGrams!: number;

  @ApiProperty()
  carbohydrateGrams!: number;

  @ApiProperty()
  fatGrams!: number;

  @ApiProperty()
  proteinPercent!: number;

  @ApiProperty()
  carbohydratePercent!: number;

  @ApiProperty()
  fatPercent!: number;

  @ApiProperty()
  createdAt!: Date;
}