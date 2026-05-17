import { Controller, Post, Get, UseGuards, Request, Param, UploadedFile, UseInterceptors } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UploadsService } from './uploads.service';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('uploads')
export class UploadsController {
  constructor(private uploadsService: UploadsService) { }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(@Request() req, @UploadedFile() file: Express.Multer.File) {
    const business = await this.uploadsService.getBusiness(req.user.userId);
    const record = await this.uploadsService.uploadFile(business.id, file.originalname, `/uploads/${file.filename}`);
    await this.uploadsService.processFile(record.id);
    return record;
  }

  @UseGuards(JwtAuthGuard)
  @Get('business/:businessId')
  async getFiles(@Param('businessId') businessId: string) {
    return this.uploadsService.getFiles(businessId);
  }
}
