import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { nanoid } from 'nanoid';
import { PrismaService } from '../prisma/prisma.service';
import {
  normalizeTemplateConfig,
} from '@shared/resume-template-config';
import type {
  CreateResumeDto as CreateResumeInput,
  UpdateResumeDto as UpdateResumeInput,
} from '@shared/resumes.schema';
import { normalizePhone, normalizeLinkedIn, normalizeWebsite, normalizeEmail } from '@shared/utils/normalization';

@Injectable()
export class ResumesService {
  private static readonly PUBLIC_SLUG_LENGTH = 10;
  private static readonly PUBLIC_SLUG_MAX_ATTEMPTS = 3;

  constructor(private prisma: PrismaService) { }

  /**
   * Normalizes a resume's template configuration, falling back to defaults
   * if any persisted values are invalid.
   */
  private normalizeResumeStyling(resume: {
    templateId?: string | null;
    themeColor?: string | null;
    fontFamily?: string | null;
  }) {
    return normalizeTemplateConfig({
      templateId: resume.templateId,
      themeColor: resume.themeColor,
      fontFamily: resume.fontFamily,
    });
  }

  /**
   * Applies normalization to a resume result before returning to the client.
   */
  private normalizeResumeResponse<T extends { templateId?: string; themeColor?: string; fontFamily?: string }>(resume: T): T {
    const normalized = this.normalizeResumeStyling(resume);
    return {
      ...resume,
      templateId: normalized.templateId,
      themeColor: normalized.themeColor,
      fontFamily: normalized.fontFamily,
    };
  }

  async findAll(userId: string) {
    const resumes = await this.prisma.resume.findMany({
      where: { userId },
      include: { job: true },
      orderBy: { updatedAt: 'desc' },
    });
    return resumes.map(resume => this.normalizeResumeResponse(resume));
  }

  async findOne(id: string, userId: string) {
    const resume = await this.prisma.resume.findFirst({
      where: { id, userId },
      include: { job: true },
    });
    if (!resume) return null;
    return this.normalizeResumeResponse(resume);
  }

  async create(userId: string, data: CreateResumeInput) {
    // 1. Fetch user profile for snapshot
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 2. Extract template config from flat fields
    const normalizedConfig = normalizeTemplateConfig({
      templateId: data.templateId,
      themeColor: data.themeColor,
      fontFamily: data.fontFamily,
    });

    // 3. Prepare header fields (Snapshot profile if not provided in data)
    const headerDisplayName = data.headerDisplayName ?? user.fullName;
    const headerTitle = data.headerTitle ?? null;
    const headerEmail = data.headerEmail ?? user.email;
    const headerPhone = data.headerPhone ?? user.phone;
    const headerLinkedIn = data.headerLinkedIn ?? user.linkedInUrl;
    const headerWebsite = data.headerWebsite ?? user.portfolioUrl;
    const headerLocation = data.headerLocation ?? (user.city && user.state ? `${user.city}, ${user.state}` : (user.city || user.state || null));

    const resume = await this.prisma.resume.create({
      data: {
        name: data.name,
        userId,
        jobId: data.jobId || null,
        selectedBullets: data.selectedBullets || [],
        sections: (data.sections || []) as unknown as Prisma.InputJsonValue,
        templateId: normalizedConfig.templateId,
        themeColor: normalizedConfig.themeColor,
        fontFamily: normalizedConfig.fontFamily,
        // Header snapshot
        headerDisplayName,
        headerTitle,
        headerEmail: headerEmail ? normalizeEmail(headerEmail) : null,
        headerPhone: headerPhone ? normalizePhone(headerPhone) : null,
        headerLinkedIn: headerLinkedIn ? normalizeLinkedIn(headerLinkedIn) : null,
        headerWebsite: headerWebsite ? normalizeWebsite(headerWebsite) : null,
        headerLocation,
      },
      include: { job: true },
    });
    return this.normalizeResumeResponse(resume);
  }

  async update(id: string, userId: string, data: UpdateResumeInput) {
    // Extract template config from flat fields if any are provided
    const hasTemplateConfig = data.templateId !== undefined ||
      data.themeColor !== undefined ||
      data.fontFamily !== undefined;

    const updateData: Prisma.ResumeUpdateInput = {
      ...(data.name && { name: data.name }),
      ...(data.jobId !== undefined && { jobId: data.jobId }),
      ...(data.selectedBullets && { selectedBullets: data.selectedBullets }),
      ...(data.sections && { sections: data.sections as unknown as Prisma.InputJsonValue }),
      // Header fields
      ...(data.headerDisplayName !== undefined && { headerDisplayName: data.headerDisplayName }),
      ...(data.headerTitle !== undefined && { headerTitle: data.headerTitle }),
      ...(data.headerEmail !== undefined && { headerEmail: data.headerEmail ? normalizeEmail(data.headerEmail) : data.headerEmail }),
      ...(data.headerPhone !== undefined && { headerPhone: data.headerPhone ? normalizePhone(data.headerPhone) : data.headerPhone }),
      ...(data.headerLinkedIn !== undefined && { headerLinkedIn: data.headerLinkedIn ? normalizeLinkedIn(data.headerLinkedIn) : data.headerLinkedIn }),
      ...(data.headerWebsite !== undefined && { headerWebsite: data.headerWebsite ? normalizeWebsite(data.headerWebsite) : data.headerWebsite }),
      ...(data.headerLocation !== undefined && { headerLocation: data.headerLocation }),
    };

    if (hasTemplateConfig) {
      const normalizedConfig = normalizeTemplateConfig({
        templateId: data.templateId,
        themeColor: data.themeColor,
        fontFamily: data.fontFamily,
      });
      updateData.templateId = normalizedConfig.templateId;
      updateData.themeColor = normalizedConfig.themeColor;
      updateData.fontFamily = normalizedConfig.fontFamily;
    }

    const resume = await this.prisma.resume.update({
      where: { id, userId },
      data: updateData,
      include: { job: true },
    });
    return this.normalizeResumeResponse(resume);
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
