import { Injectable, BadGatewayException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as XLSX from 'xlsx';
import * as csv from 'csv-parser';
import * as fs from 'fs';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class UploadsService {
  constructor(
    private prisma: PrismaService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) { }

  async processFile(fileId: string) {
    const file = await this.prisma.uploadedFile.findUnique({ where: { id: fileId } });
    if (!file) throw new Error('File not found');

    const workbook = XLSX.readFile(file.file_url.replace('/uploads/', './uploads/'), { cellDates: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet, { raw: false });

    // Collect unique product names from the CSV (column named 'product')
    const productNames = new Set<string>();
    data.forEach((row: Record<string, any>) => {
      const name = (row.product_name || row.product)?.toString().trim();
      if (name) {
        productNames.add(name);
      }
    });

    // Find existing products for this business by product name
    const existingProducts = await this.prisma.product.findMany({
      where: {
        business_id: file.business_id,
        product_name: {
          in: Array.from(productNames),
        },
      },
      select: { id: true, product_name: true },
    });

    // Map product name to product ID for existing products
    const productMap = new Map<string, string>();
    existingProducts.forEach(p => {
      productMap.set(p.product_name, p.id);
    });

    // Identify missing product names
    const missingNames = Array.from(productNames).filter(name => !productMap.has(name));

    // Create missing products (price set to 0, user can update later)
    for (const name of missingNames) {
      const product = await this.prisma.product.create({
        data: {
          business_id: file.business_id,
          product_name: name,
          category: null,
          stock: 0,
          price: 0,
        },
      });
      productMap.set(name, product.id);
    }

    // Build sales history records
    const sales = data.map((row: Record<string, any>) => {
      const productName = (row.product_name || row.product)?.toString().trim();

      if (!productName) {
        throw new Error('Product name is required');
      }

      const productId = productMap.get(productName);

      if (!productId) {
        throw new Error(`Product not found: ${productName}`);
      }

      return {
        business_id: file.business_id,
        product_id: productId,
        sale_date: new Date(row.date || row.sale_date),
        quantity_sold: parseInt(row.quantity || row.quantity_sold),
        revenue: parseFloat(row.revenue || 0),
      };
    });

    await this.prisma.salesHistory.createMany({ data: sales });
    await this.prisma.uploadedFile.update({ where: { id: fileId }, data: { processed: true } });

    return { processed: sales.length };
  }

  async uploadFile(businessId: string, filename: string, filepath: string) {
    return this.prisma.uploadedFile.create({
      data: {
        business_id: businessId,
        file_name: filename,
        file_url: filepath,
        processed: false,
      },
    });
  }

  async getFiles(businessId: string) {
    return this.prisma.uploadedFile.findMany({
      where: { business_id: businessId },
      orderBy: { created_at: 'desc' },
    });
  }

  async getBusiness(userId: string) {
    return this.prisma.business.findFirst({ where: { user_id: userId } });
  }
}
