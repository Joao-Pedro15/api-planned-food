import { Injectable } from '@nestjs/common';
import { FoodsRepository } from 'src/database/repositories/foods.repository';
import { GetFoodsQueryDto } from './dto/schemas/get-foods.dto';

@Injectable()
export class FoodsService {
  constructor(private readonly foodsRepository: FoodsRepository) {}

  async get(query: GetFoodsQueryDto) {
    return await this.foodsRepository.get(query);
  }
}
