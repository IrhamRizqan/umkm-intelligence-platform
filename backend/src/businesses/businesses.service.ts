import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessesService {
  constructor(private prisma: PrismaService) {}

  async findByUserId(userId: string) {
    return this.prisma.business.findMany({
      where: { user_id: userId },
      include: { products: true, sales: true, forecasts: true },
    });
  }

  async create(userId: string, data: { business_name: string; business_type?: string }) {
    const existing = await this.prisma.business.findFirst({
      where: { user_id: userId }
    });

    if (existing) {
      throw new Error('Maksimal 1 bisnis per pengguna. Anda sudah memiliki bisnis.');
    }

    return this.prisma.business.create({
      data: {
        user_id: userId,
        business_name: data.business_name,
        business_type: data.business_type,
      }
    });
  }

  async findById(id: string) {
    const business = await this.prisma.business.findUnique({
      where: { id },
      include: { products: true, sales: true, forecasts: true },
    });
    if (!business) throw new NotFoundException('Business not found');
    return business;
  }

  async update(id: string, data: { business_name?: string; business_type?: string }) {
    return this.prisma.business.update({
      where: { id },
      data,
    });
  }

  async getAnalytics(businessId: string) {
    const [sales, products, forecasts] = await Promise.all([
      this.prisma.salesHistory.findMany({ where: { business_id: businessId } }),
      this.prisma.product.findMany({ where: { business_id: businessId } }),
      this.prisma.forecast.findMany({ where: { business_id: businessId } }),
    ]);

    const totalRevenue = sales.reduce((sum, s) => sum + s.revenue, 0);
    const totalProducts = products.length;
    const lowStock = products.filter((p) => p.stock < 10).length;

    return { totalRevenue, totalProducts, lowStock, salesCount: sales.length };
  }
}
