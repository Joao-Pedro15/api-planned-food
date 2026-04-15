import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const updateMealSchema = z.object({
  name: z.string().min(1).optional(),
  mealTime: z.coerce.date().optional(),
});

export class UpdateMealDto extends createZodDto(updateMealSchema) {
  @ApiProperty({ example: 'Café da manhã', required: false })
  name?: string;

  @ApiProperty({ example: '2026-04-15T07:30:00.000Z', required: false })
  mealTime?: Date;
}
