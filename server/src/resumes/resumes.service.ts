import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { nanoid } from 'nanoid';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateResumeDto as CreateResumeInput,
  UpdateResumeDto as UpdateResumeInput,
} from '@shared/resumes.schema';

@Injectable()
export class ResumesService {
  private static readonly PUBLIC_SLUG_LENGTH = 10;
  private static readonly PUBLIC_SLUG_MAX_ATTEMPTS = 3;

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

  async togglePublicVisibility(id: string, userId: string, isPublic: boolean) {
    if (!isPublic) {
      try {
        return await this.prisma.resume.update({
          where: { id, userId },
          data: { isPublic: false },
          include: { job: true },
        });
      } catch (error) {
        if (this.isNotFoundError(error)) {
          throw new NotFoundException('Resume not found');
        }

        throw error;
      }
    }

    for (let attempt = 0; attempt < ResumesService.PUBLIC_SLUG_MAX_ATTEMPTS; attempt++) {
      try {
        return await this.prisma.resume.update({
          where: { id, userId },
          data: {
            isPublic: true,
            publicSlug: nanoid(ResumesService.PUBLIC_SLUG_LENGTH),
          },
          include: { job: true },
        });
      } catch (error) {
        if (this.isNotFoundError(error)) {
          throw new NotFoundException('Resume not found');
        }

        if (!this.isUniqueConstraintError(error) || attempt === ResumesService.PUBLIC_SLUG_MAX_ATTEMPTS - 1) {
          throw error;
        }
      }
    }

    throw new Error('Unable to generate unique public slug');
  }

  private isUniqueConstraintError(error: unknown) {
    const code = (error as Prisma.PrismaClientKnownRequestError & { code?: string })?.code;
    return code === 'P2002';
  }

  private isNotFoundError(error: unknown) {
    const code = (error as Prisma.PrismaClientKnownRequestError & { code?: string })?.code;
    return code === 'P2025';
  }
}
