import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new UnauthorizedException('Email already registered');

    const password_hash = await bcrypt.hash(dto.password, 10);
    const role = dto.email.endsWith('@admin.com') ? 'ADMIN' : 'USER';
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password_hash,
      role,
    });

    await this.usersService.createBusiness(user.id, {
      business_name: dto.business_name,
      business_type: dto.business_type,
    });

    const token = this.generateToken(user);
    return { user: this.sanitizeUser(user), token };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.password_hash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const token = this.generateToken(user);
    return { user: this.sanitizeUser(user), token };
  }

  private generateToken(user: { id: string; email: string; role: string }) {
    return this.jwtService.sign({ sub: user.id, email: user.email, role: user.role });
  }

  private sanitizeUser(user: { password_hash: string; [key: string]: any }) {
    const { password_hash, ...rest } = user;
    return rest;
  }
}
