import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { NutritionPlansService } from './nutrition-plans.service';
import { CreateNutritionPlanDto } from './dto/schemas/create-nutrition-plan.dto';

@Controller('nutrition-plans')
@UseGuards(JwtAuthGuard)
export class NutritionPlansController {
  constructor(private readonly nutritionPlansService: NutritionPlansService) { }

  @Post()
  async create(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateNutritionPlanDto
  ) {
    const plan = await this.nutritionPlansService.create(req.user.id, dto);
    return { success: true, data: plan };
  }

  @Get('active')
  async getActive(@Request() req: { user: { id: string } }) {
    const plan = await this.nutritionPlansService.getActivePlan(req.user.id);
    return { success: true, data: plan };
  }

  @Get('history')
  async getHistory(@Request() req: { user: { id: string } }) {
    const plans = await this.nutritionPlansService.getHistory(req.user.id);
    return { success: true, data: plans };
  }

  @Get('has-active')
  async hasActivePlan(@Request() req: { user: { id: string } }) {
    const hasActive = await this.nutritionPlansService.hasActivePlan(req.user.id);
    return { success: true, data: { hasActive } };
  }
}