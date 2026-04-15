import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const createMealSchema = z.object({
  name: z.string().min(1),
  mealTime: z.coerce.date(),
});

export class CreateMealDto extends createZodDto(createMealSchema) {
  @ApiProperty({ example: 'Café da manhã' })
  name!: string;

  @ApiProperty({ example: '2026-04-15T07:30:00.000Z' })
  mealTime!: Date;
}
