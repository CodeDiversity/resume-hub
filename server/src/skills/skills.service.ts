import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { SkillCategory } from '@prisma/client';
import { PaginatedResult } from '../common/pagination.dto';

@Injectable()
export class SkillsService {
  constructor(private prisma: PrismaService) { }

  async create(userId: string, createDto: CreateSkillDto) {
    const skill = await this.prisma.skill.create({
      data: {
        name: createDto.name,
        category: createDto.category,
        proficiency: createDto.proficiency || 'INTERMEDIATE',
        userId,
      },
    });

    return skill;
  }

  async findAll(userId: string, page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where = { userId };
    const [skills, total] = await Promise.all([
      this.prisma.skill.findMany({
        where,
        orderBy: {
          name: 'asc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.skill.count({ where }),
    ]);

    return {
      data: skills,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findByCategory(userId: string, category: SkillCategory, page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where = { userId, category };
    const [skills, total] = await Promise.all([
      this.prisma.skill.findMany({
        where,
        orderBy: {
          name: 'asc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.skill.count({ where }),
    ]);

    return {
      data: skills,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, userId: string) {
    const skill = await this.prisma.skill.findFirst({
      where: {
        id,
        userId,
      },
    });

    return skill;
  }

  async update(id: string, userId: string, updateDto: UpdateSkillDto) {
    // First verify ownership
    const existing = await this.prisma.skill.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    const updated = await this.prisma.skill.update({
      where: { id, userId },
      data: {
        ...(updateDto.name && { name: updateDto.name }),
        ...(updateDto.category && { category: updateDto.category }),
        ...(updateDto.proficiency !== undefined && { proficiency: updateDto.proficiency }),
      },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const skill = await this.prisma.skill.findFirst({
      where: { id, userId },
    });

    if (!skill) {
      return null;
    }

    await this.prisma.skill.delete({
      where: { id, userId },
    });

    return skill;
  }
}
