import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResumeDto, UpdateResumeDto } from './resumes.dto';
import { PaginatedResult } from '../common/pagination.dto';

@Injectable()
export class ResumesService {
  constructor(private prisma: PrismaService) { }

  async findAll(userId: string, page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where = { userId };
    const [data, total] = await Promise.all([
      this.prisma.resume.findMany({
        where,
        include: { job: true },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.resume.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, userId: string) {
    return this.prisma.resume.findFirst({
      where: { id, userId },
      include: { job: true },
    });
  }

  async create(userId: string, data: CreateResumeDto) {
    return this.prisma.resume.create({
      data: {
        name: data.name,
        userId,
        jobId: data.jobId || null,
        selectedBullets: data.selectedBullets || [],
        sections: (data.sections || []) as unknown as Prisma.InputJsonValue,
      },
      include: { job: true },
    });
  }

  async update(id: string, userId: string, data: UpdateResumeDto) {
    return this.prisma.resume.update({
      where: { id, userId },
      data: {
        name: data.name,
        jobId: data.jobId,
        selectedBullets: data.selectedBullets,
        sections: data.sections as unknown as Prisma.InputJsonValue,
      },
      include: { job: true },
    });
  }

  async remove(id: string, userId: string) {
    return this.prisma.resume.delete({
      where: { id, userId },
    });
  }
}
