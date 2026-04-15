import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MealsService } from './meals.service';
import { CreateMealDto } from './dto/schemas/create-meal.dto';
import { UpdateMealDto } from './dto/schemas/update-meal.dto';
import { CreateMealItemDto, UpdateMealItemDto } from './dto/schemas/create-meal-item.dto';
import { QueryMealsDto } from './dto/schemas/query-meals.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
  };
}

@ApiTags('Meals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('meals')
export class MealsController {
  constructor(private readonly mealsService: MealsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar refeição' })
  async create(@Req() req: AuthenticatedRequest, @Body() dto: CreateMealDto) {
    const meal = await this.mealsService.create(req.user.id, dto);
    return { success: true, data: meal };
  }

  @Get()
  @ApiOperation({ summary: 'Listar refeições do usuário' })
  async findAll(@Req() req: AuthenticatedRequest, @Query() query: QueryMealsDto) {
    const meals = await this.mealsService.findAll(req.user.id, query);
    return { success: true, data: meals };
  }

  @Get('daily-summary')
  @ApiOperation({ summary: 'Resumo nutricional diário' })
  async dailySummary(@Req() req: AuthenticatedRequest, @Query('date') date: string) {
    const parsedDate = new Date(date);
    const summary = await this.mealsService.getDailySummary(req.user.id, parsedDate);
    return { success: true, data: summary };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar refeição por ID' })
  async findOne(@Req() req: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    const meal = await this.mealsService.findOne(req.user.id, id);
    return { success: true, data: meal };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar refeição' })
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMealDto,
  ) {
    const meal = await this.mealsService.update(req.user.id, id, dto);
    return { success: true, data: meal };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover refeição' })
  async delete(@Req() req: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    await this.mealsService.delete(req.user.id, id);
    return { success: true, data: null };
  }

  @Post(':mealId/items')
  @ApiOperation({ summary: 'Adicionar alimento à refeição' })
  async addItem(
    @Req() req: AuthenticatedRequest,
    @Param('mealId', ParseIntPipe) mealId: number,
    @Body() dto: CreateMealItemDto,
  ) {
    const item = await this.mealsService.addItem(req.user.id, mealId, dto);
    return { success: true, data: item };
  }

  @Put(':mealId/items/:itemId')
  @ApiOperation({ summary: 'Atualizar quantidade de item' })
  async updateItem(
    @Req() req: AuthenticatedRequest,
    @Param('mealId', ParseIntPipe) mealId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateMealItemDto,
  ) {
    const item = await this.mealsService.updateItem(req.user.id, mealId, itemId, dto);
    return { success: true, data: item };
  }

  @Delete(':mealId/items/:itemId')
  @ApiOperation({ summary: 'Remover item da refeição' })
  async deleteItem(
    @Req() req: AuthenticatedRequest,
    @Param('mealId', ParseIntPipe) mealId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
  ) {
    await this.mealsService.deleteItem(req.user.id, mealId, itemId);
    return { success: true, data: null };
  }

  @Get(':mealId/nutrition')
  @ApiOperation({ summary: 'Totais nutricionais de uma refeição' })
  async getMealNutrition(
    @Req() req: AuthenticatedRequest,
    @Param('mealId', ParseIntPipe) mealId: number,
  ) {
    const nutrition = await this.mealsService.getMealNutrition(req.user.id, mealId);
    return { success: true, data: nutrition };
  }
}
