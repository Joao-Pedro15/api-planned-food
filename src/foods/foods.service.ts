import { Injectable } from '@nestjs/common';
import { FoodsRepository } from 'src/database/repositories/foods.repository';
import { GetFoodsQueryDto } from './dto/schemas/get-foods.dto';
import { CategoriesRepository } from 'src/database/repositories/categories.repository';

@Injectable()
export class FoodsService {
  constructor(
    private readonly foodsRepository: FoodsRepository,
    private readonly categoriesRepository: CategoriesRepository
  ) { }

  async get(query: GetFoodsQueryDto) {
    return await this.foodsRepository.get(query);
  }

  async getOne(id: number) {
    const food = await this.foodsRepository.getById(id)
    if (!food) throw new Error('not found food')
    return food
  }

  async getCategories() {
    return await this.categoriesRepository.get()
  }
}
