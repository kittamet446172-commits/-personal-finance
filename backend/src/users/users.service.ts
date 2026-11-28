import { Injectable, BadRequestException } from '@nestjs/common';
import { hashPassword } from 'better-auth/crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, image: true, createdAt: true },
    });
  }

  async updateProfile(id: string, data: { name: string }) {
    return this.prisma.user.update({
      where: { id },
      data: { name: data.name },
      select: { id: true, name: true, email: true, image: true, updatedAt: true },
    });
  }

  async resetPassword(email: string, inviteCode: string, newPassword: string) {
    const expected = process.env.INVITE_CODE;
    if (!expected || inviteCode !== expected) {
      throw new BadRequestException('รหัสยืนยันไม่ถูกต้อง');
    }
    if (newPassword.length < 8) {
      throw new BadRequestException('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
    }
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException('ไม่พบอีเมลนี้ในระบบ');

    const hashed = await hashPassword(newPassword);
    await this.prisma.account.updateMany({
      where: { userId: user.id, providerId: 'credential' },
      data: { password: hashed },
    });
    return { message: 'รีเซ็ตรหัสผ่านสำเร็จ' };
  }

  async updateAvatar(id: string, imageUrl: string) {
    return this.prisma.user.update({
      where: { id },
      data: { image: imageUrl },
      select: { id: true, name: true, email: true, image: true, updatedAt: true },
    });
  }
}
