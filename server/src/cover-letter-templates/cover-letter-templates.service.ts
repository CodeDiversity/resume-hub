import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCoverLetterTemplateDto } from './dto/create-cover-letter-template.dto';
import { UpdateCoverLetterTemplateDto } from './dto/update-cover-letter-template.dto';

@Injectable()
export class CoverLetterTemplatesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateCoverLetterTemplateDto) {
    return this.prisma.coverLetterTemplate.create({
      data: {
        name: dto.name,
        category: dto.category,
        content: dto.content as any,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.coverLetterTemplate.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.coverLetterTemplate.findFirst({
      where: { id, userId },
    });
  }

  async update(id: string, userId: string, dto: UpdateCoverLetterTemplateDto) {
    const existing = await this.prisma.coverLetterTemplate.findFirst({
      where: { id, userId },
    });
    if (!existing) return null;
    return this.prisma.coverLetterTemplate.update({
      where: { id, userId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.content !== undefined && { content: dto.content as any }),
      },
    });
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.coverLetterTemplate.findFirst({
      where: { id, userId },
    });
    if (!existing) return null;
    await this.prisma.coverLetterTemplate.delete({
      where: { id, userId },
    });
    return existing;
  }

  async clone(id: string, userId: string) {
    const existing = await this.prisma.coverLetterTemplate.findFirst({
      where: { id, userId },
    });
    if (!existing) return null;
    return this.prisma.coverLetterTemplate.create({
      data: {
        name: `${existing.name} (Copy)`,
        category: existing.category,
        content: existing.content as any,
        userId,
      },
    });
  }
}