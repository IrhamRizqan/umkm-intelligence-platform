import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SalesService } from './sales.service';

@Controller('sales')
export class SalesController {
  constructor(private salesService: SalesService) {}

  @UseGuards(JwtAuthGuard)
  @Get('business/:businessId')
  async getByBusiness(@Param('businessId') businessId: string) {
    return this.salesService.findByBusiness(businessId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('business/:businessId/trend')
  async getTrend(@Param('businessId') businessId: string, @Query('days') days: string) {
    return this.salesService.getRevenueTrend(businessId, parseInt(days) || 30);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() data: any) {
    return this.salesService.create(data);
  }

  @UseGuards(JwtAuthGuard)
  @Post('bulk')
  async bulkCreate(@Body() data: { sales: any[] }) {
    return this.salesService.bulkCreate(data.sales);
  }
}
