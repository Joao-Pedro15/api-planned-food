import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const createMealItemSchema = z.object({
  foodId: z.number().int().positive(),
  quantity: z.number().positive(),
});

export class CreateMealItemDto extends createZodDto(createMealItemSchema) {
  @ApiProperty({ example: 1 })
  foodId!: number;

  @ApiProperty({ example: 150, description: 'Quantidade em gramas' })
  quantity!: number;
}

const updateMealItemSchema = z.object({
  quantity: z.number().positive(),
});

export class UpdateMealItemDto extends createZodDto(updateMealItemSchema) {
  @ApiProperty({ example: 200, description: 'Quantidade em gramas' })
  quantity!: number;
}
