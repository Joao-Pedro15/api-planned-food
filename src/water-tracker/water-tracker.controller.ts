import { Controller, Get, Post, Delete, Body, Query, UseGuards, Request, Param } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { WaterTrackerService } from './water-tracker.service';
import { CreateWaterIntakeDto } from './dto/schemas/water-tracker.dto';

@Controller('water-tracker')
@UseGuards(JwtAuthGuard)
export class WaterTrackerController {
  constructor(private readonly waterTrackerService: WaterTrackerService) {}

  @Get('daily')
  async getDailySummary(
    @Request() req: { user: { id: string } },
    @Query('date') date: string,
  ) {
    const summary = await this.waterTrackerService.getDailySummary(req.user.id, date);
    return { success: true, data: summary };
  }

  @Get('history')
  async getHistory(
    @Request() req: { user: { id: string } },
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    const history = await this.waterTrackerService.getHistory(req.user.id, startDate, endDate);
    return { success: true, data: history };
  }

  @Post('intake')
  async addIntake(
    @Request() req: { user: { id: string } },
    @Body() dto: CreateWaterIntakeDto,
  ) {
    const intake = await this.waterTrackerService.addIntake(req.user.id, dto);
    return { success: true, data: intake };
  }

  @Delete('intake/:id')
  async deleteIntake(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
  ) {
    const intake = await this.waterTrackerService.deleteIntake(req.user.id, id);
    return { success: true, data: intake };
  }

  @Get('goal')
  async getWaterGoal(@Request() req: { user: { id: string } }) {
    const goal = await this.waterTrackerService.getOrCreateWaterGoal(req.user.id);
    return { success: true, data: goal };
  }
}
