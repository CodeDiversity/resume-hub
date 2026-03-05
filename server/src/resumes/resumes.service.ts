import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateResumeDto as CreateResumeInput,
  UpdateResumeDto as UpdateResumeInput,
} from '@shared/resumes.schema';

@Injectable()
export class ResumesService {
  constructor(private prisma: PrismaService) { }

  async findAll(userId: string) {
    return this.prisma.resume.findMany({
      where: { userId },
      include: { job: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.resume.findFirst({
      where: { id, userId },
      include: { job: true },
    });
  }

  async create(userId: string, data: CreateResumeInput) {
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

  async update(id: string, userId: string, data: UpdateResumeInput) {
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
