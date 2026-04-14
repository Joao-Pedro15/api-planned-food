import { ApiProperty } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export enum CategoriesEnum {
  Cereais = 'Cereais e derivados',
  Verduras = 'Verduras, hortaliças e derivados',
  Frutas = 'Frutas e derivados',
  Gorduras = 'Gorduras e óleos',
  Pescados = 'Pescados e frutos do mar',
  Carnes = 'Carnes e derivados',
  Leites = 'Leite e derivados',
  Bebidas = 'Bebidas (alcoólicas e não alcoólicas)',
  Ovos = 'Ovos e derivados',
  Doces = 'Produtos açucarados',
  Miscelaneas = 'Miscelâneas',
  Industrializados = 'Outros alimentos industrializados',
  PrepareFoods = 'Alimentos preparados',
  Legumes = 'Leguminosas e derivados',
  Nozes = 'Nozes e sementes',
}

const querySchema = z.object({
  category: z.nativeEnum(CategoriesEnum).optional(),
  name: z.string().optional(),
  pageSize: z
    .string()
    .transform((pageSize) => Number(pageSize))
    .default('30'),
  page: z
    .string()
    .transform((page) => Number(page))
    .default('1'),
});

export class GetFoodsQueryDto extends createZodDto(querySchema) {
  @ApiProperty({ enum: CategoriesEnum, required: false })
  category?: CategoriesEnum

  @ApiProperty({ type: String, required: false })
  name?: string

  @ApiProperty({ type: String, required: false })
  page!: number

  @ApiProperty({ type: String, required: false })
  pageSize!: number
}
