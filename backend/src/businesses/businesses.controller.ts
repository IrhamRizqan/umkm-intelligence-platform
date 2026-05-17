import { Controller, Get, Post, UseGuards, Request, Put, Body, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BusinessesService } from './businesses.service';

@Controller('businesses')
export class BusinessesController {
  constructor(private businessesService: BusinessesService) { }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyBusinesses(@Request() req) {
    return this.businessesService.findByUserId(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createBusiness(@Request() req, @Body() data: { business_name: string; business_type?: string }) {
    try {
      return await this.businessesService.create(req.user.userId, data);
    } catch (error) {
      throw new Error(error.message);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getBusiness(@Param('id') id: string) {
    return this.businessesService.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateBusiness(@Param('id') id: string, @Body() data: any) {
    return this.businessesService.update(id, data);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/analytics')
  async getAnalytics(@Param('id') id: string) {
    return this.businessesService.getAnalytics(id);
  }
}
