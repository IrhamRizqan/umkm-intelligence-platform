import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async findByBusiness(businessId: string) {
    return this.prisma.salesHistory.findMany({
      where: { business_id: businessId },
      include: { product: true },
      orderBy: { sale_date: 'desc' },
    });
  }

  async create(data: { business_id: string; product_id: string; sale_date: Date; quantity_sold: number; revenue: number }) {
    return this.prisma.salesHistory.create({ data });
  }

  async bulkCreate(sales: Array<{ business_id: string; product_id: string; sale_date: Date; quantity_sold: number; revenue: number }>) {
    return this.prisma.salesHistory.createMany({ data: sales });
  }

  async getRevenueTrend(businessId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.salesHistory.groupBy({
      by: ['sale_date'],
      where: {
        business_id: businessId,
        sale_date: { gte: startDate },
      },
      _sum: { revenue: true, quantity_sold: true },
      orderBy: { sale_date: 'asc' },
    });
  }
}
