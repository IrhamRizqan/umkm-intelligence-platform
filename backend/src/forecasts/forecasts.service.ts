import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ForecastsService {
  constructor(
    private prisma: PrismaService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  async findByBusiness(businessId: string) {
    return this.prisma.forecast.findMany({
      where: { business_id: businessId },
      include: { product: true },
      orderBy: { forecast_date: 'desc' },
    });
  }

  async generateForecast(businessId: string, productId: string) {
    const sales = await this.prisma.salesHistory.findMany({
      where: { business_id: businessId, product_id: productId },
      orderBy: { sale_date: 'asc' },
    });

    if (sales.length < 5) throw new Error('Insufficient sales data for forecasting');

    const forecastServiceUrl = this.configService.get('FORECAST_SERVICE_URL') || 'http://localhost:8000';

    try {
      const response = await firstValueFrom(
        this.httpService.post(`${forecastServiceUrl}/forecast/generate`, {
          product_id: productId,
          sales_history: sales.map((s) => ({
            date: s.sale_date,
            quantity: s.quantity_sold,
          })),
        }),
      );

      const forecast = await this.prisma.forecast.create({
        data: {
          business_id: businessId,
          product_id: productId,
          forecast_date: new Date(),
          predicted_quantity: response.data.predicted_quantity,
          confidence_score: response.data.confidence_score,
          model_used: response.data.model_used || 'prophet',
          trend: response.data.trend,
        },
        include: { product: true },
      });

      return forecast;
    } catch (error) {
      throw new Error(`Forecast generation failed: ${error.message}`);
    }
  }

  async deleteOne(id: string) {
    return this.prisma.forecast.delete({ where: { id } });
  }

  async deleteAllByBusiness(businessId: string) {
    return this.prisma.forecast.deleteMany({ where: { business_id: businessId } });
  }
}
