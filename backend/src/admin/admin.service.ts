import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    const [users, businesses, files, aiLogs] = await Promise.all([
      this.prisma.user.findMany({ include: { businesses: true } }),
      this.prisma.business.findMany({ include: { products: true, sales: true } }),
      this.prisma.uploadedFile.findMany({ include: { business: true } }),
      this.prisma.aiUsageLog.findMany({ include: { user: true } }),
    ]);

    const totalRevenue = businesses.reduce(
      (sum, b) => sum + b.sales.reduce((s, sale) => s + sale.revenue, 0),
      0,
    );

    const totalTokens = aiLogs.reduce((sum, log) => sum + log.tokens_input + log.tokens_output, 0);
    const estimatedCost = aiLogs.reduce((sum, log) => sum + log.estimated_cost, 0);

    return {
      totalUsers: users.length,
      totalBusinesses: businesses.length,
      totalProducts: businesses.reduce((sum, b) => sum + b.products.length, 0),
      totalRevenue,
      totalFiles: files.length,
      totalTokens,
      estimatedCost,
      recentUsers: users.slice(-5),
      recentFiles: files.slice(-5),
    };
  }

  async getUsers() {
    return this.prisma.user.findMany({ include: { businesses: true } });
  }

  async getFiles() {
    return this.prisma.uploadedFile.findMany({ include: { business: true } });
  }

  async getAiLogs() {
    return this.prisma.aiUsageLog.findMany({ include: { user: true } });
  }

  async suspendUser(userId: string) {
    return this.prisma.user.update({ where: { id: userId }, data: { role: 'USER' } });
  }

  async deleteUser(userId: string) {
    return this.prisma.user.delete({ where: { id: userId } });
  }

  async getBusinesses() {
    return this.prisma.business.findMany({
      include: { user: true, products: true },
    });
  }

  async deleteBusiness(businessId: string) {
    return this.prisma.business.delete({ where: { id: businessId } });
  }

  async deleteProduct(productId: string) {
    return this.prisma.product.delete({ where: { id: productId } });
  }
}