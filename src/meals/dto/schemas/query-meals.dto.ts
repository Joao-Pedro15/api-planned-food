import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const queryMealsSchema = z.object({
  date: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  startDate: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  endDate: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
});

export class QueryMealsDto extends createZodDto(queryMealsSchema) {
  @ApiProperty({ required: false, example: '2026-04-15' })
  date?: Date;

  @ApiProperty({ required: false, example: '2026-04-15' })
  startDate?: Date;

  @ApiProperty({ required: false, example: '2026-04-20' })
  endDate?: Date;
}
