import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findByBusiness(businessId: string) {
    return this.prisma.product.findMany({
      where: { business_id: businessId },
      include: { sales: true, forecasts: true },
    });
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { sales: true, forecasts: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(data: { business_id: string; product_name: string; category?: string; stock: number; price: number }) {
    return this.prisma.product.create({ data });
  }

  async update(id: string, data: { product_name?: string; category?: string; stock?: number; price?: number }) {
    return this.prisma.product.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.product.delete({ where: { id } });
  }

  async getTopSelling(businessId: string) {
    const products = await this.prisma.product.findMany({
      where: { business_id: businessId },
      include: { sales: true },
    });

    return products
      .map((p) => ({
        ...p,
        totalSold: p.sales.reduce((sum, s) => sum + s.quantity_sold, 0),
      }))
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5);
  }
}
