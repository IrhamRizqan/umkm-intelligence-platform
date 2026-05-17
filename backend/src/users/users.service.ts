import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { businesses: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email }, include: { businesses: true } });
  }

  async create(data: { name: string; email: string; password_hash: string; role?: UserRole }) {
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password_hash: data.password_hash,
        role: data.role || 'USER',
      },
    });
  }

  async createBusiness(userId: string, data: { business_name: string; business_type?: string }) {
    return this.prisma.business.create({
      data: {
        user_id: userId,
        business_name: data.business_name,
        business_type: data.business_type,
      },
    });
  }

  async findAll() {
    return this.prisma.user.findMany({ include: { businesses: true } });
  }

  async updateRole(userId: string, role: UserRole) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });
  }

  async updateProfile(userId: string, data: { name?: string }) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
      },
    });
  }
}
