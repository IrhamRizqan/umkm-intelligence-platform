import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ForecastsService } from './forecasts.service';

@Controller('forecasts')
export class ForecastsController {
  constructor(private forecastsService: ForecastsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('business/:businessId')
  async getByBusiness(@Param('businessId') businessId: string) {
    return this.forecastsService.findByBusiness(businessId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  async generate(@Body() data: { business_id: string; product_id: string }) {
    return this.forecastsService.generateForecast(data.business_id, data.product_id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteOne(@Param('id') id: string) {
    return this.forecastsService.deleteOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('business/:businessId')
  async deleteAllByBusiness(@Param('businessId') businessId: string) {
    return this.forecastsService.deleteAllByBusiness(businessId);
  }
}
