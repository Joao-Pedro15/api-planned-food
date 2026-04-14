import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { FoodsService } from './foods.service';
import { GetFoodsQueryDto } from './dto/schemas/get-foods.dto';

@Controller('foods')
export class FoodsController {
  constructor(private readonly foodsService: FoodsService) { }

  @Get('/list')
  async listFoods(@Query() query: GetFoodsQueryDto) {
    return await this.foodsService.get(query);
  }

  @Get('/:id/food-id')
  async listFood(@Param('id', ParseIntPipe) id: number) {
    return await this.foodsService.getOne(id)
  }

  @Get('/categories')
  async listCategories() {
    return await this.foodsService.getCategories()
  }

}
