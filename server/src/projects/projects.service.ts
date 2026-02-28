import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginatedResult } from '../common/pagination.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) { }

  async create(userId: string, createDto: CreateProjectDto) {
    const project = await this.prisma.project.create({
      data: {
        name: createDto.name,
        description: createDto.description,
        startDate: new Date(createDto.startDate),
        endDate: createDto.endDate ? new Date(createDto.endDate) : null,
        url: createDto.url,
        highlights: createDto.highlights || [],
        userId,
      },
    });

    return project;
  }

  async findAll(userId: string, page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where = { userId };
    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        orderBy: {
          startDate: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data: projects,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, userId: string) {
    const project = await this.prisma.project.findFirst({
      where: {
        id,
        userId,
      },
    });

    return project;
  }

  async update(id: string, userId: string, updateDto: UpdateProjectDto) {
    // First verify ownership
    const existing = await this.prisma.project.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    const updated = await this.prisma.project.update({
      where: { id, userId },
      data: {
        ...(updateDto.name && { name: updateDto.name }),
        ...(updateDto.description !== undefined && { description: updateDto.description }),
        ...(updateDto.startDate && { startDate: new Date(updateDto.startDate) }),
        ...(updateDto.endDate !== undefined && {
          endDate: updateDto.endDate ? new Date(updateDto.endDate) : null,
        }),
        ...(updateDto.url !== undefined && { url: updateDto.url }),
        ...(updateDto.highlights !== undefined && { highlights: updateDto.highlights }),
      },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, userId },
    });

    if (!project) {
      return null;
    }

    await this.prisma.project.delete({
      where: { id, userId },
    });

    return project;
  }
}
