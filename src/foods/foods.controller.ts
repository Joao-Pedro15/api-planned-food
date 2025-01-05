import { Controller, Get, Query } from '@nestjs/common';
import { FoodsService } from './foods.service';
import { GetFoodsQueryDto } from './dto/schemas/get-foods.dto';

@Controller('foods')
export class FoodsController {
  constructor(private readonly foodsService: FoodsService) {}

  @Get('/list')
  async listFoods(@Query() query: GetFoodsQueryDto) {
    console.log({ query });
    return await this.foodsService.get(query);
  }
}
