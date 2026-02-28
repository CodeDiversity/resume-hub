import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { SkillCategory } from '@prisma/client';

@Injectable()
export class SkillsService {
  constructor(private prisma: PrismaService) {}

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

  async findAll(userId: string) {
    const skills = await this.prisma.skill.findMany({
      where: {
        userId,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return skills;
  }

  async findByCategory(userId: string, category: SkillCategory) {
    const skills = await this.prisma.skill.findMany({
      where: {
        userId,
        category,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return skills;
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
