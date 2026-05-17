import { Controller, Post, Body, UseGuards, Request, Get, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('consult')
  async consult(@Request() req, @Body() data: { business_id: string; message: string }) {
    return this.aiService.consult(data.business_id, req.user.userId, data.message);
  }

  @UseGuards(JwtAuthGuard)
  @Get('conversations')
  async getConversations(@Request() req, @Query('business_id') businessId: string) {
    return this.aiService.getConversations(businessId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('usage')
  async getUsage(@Request() req) {
    return this.aiService.getUsageLogs(req.user.userId);
  }
}

@Controller('admin/ai')
export class AdminAiController {
  constructor(private aiService: AiService) {}

  @Get('logs')
  async getLogs() {
    return this.aiService.getUsageLogs();
  }
}
