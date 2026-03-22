import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Injectable()
export class ApplicationsService {
  private readonly logger = new Logger(ApplicationsService.name);

  constructor(private prisma: PrismaService) { }

  async create(userId: string, createApplicationDto: CreateApplicationDto) {
    const { jobId, resumeId, coverLetterId } = createApplicationDto;

    // Verify job exists and belongs to authenticated user
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, userId },
    });

    if (!job) {
      throw new BadRequestException('Job not found or does not belong to user');
    }

    // Verify resume exists and belongs to authenticated user (if provided)
    if (resumeId) {
      const resume = await this.prisma.resume.findFirst({
        where: { id: resumeId, userId },
      });

      if (!resume) {
        throw new BadRequestException('Resume not found or does not belong to user');
      }
    }

    // Verify coverLetterId belongs to authenticated user (if provided)
    if (coverLetterId) {
      const template = await this.prisma.coverLetterTemplate.findFirst({
        where: { id: coverLetterId, userId },
      });
      if (!template) {
        throw new BadRequestException('Cover letter template not found or does not belong to user');
      }
    }

    try {
      // Convert date string to ISO-8601 DateTime if needed
      const appliedDate = new Date(createApplicationDto.appliedDate);

      return await this.prisma.application.create({
        data: {
          ...createApplicationDto,
          appliedDate,
          userId,
        },
        include: {
          job: true,
          coverLetter: true,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to create application: ${error.message}`, error.stack);
      throw new InternalServerErrorException(`Failed to create application: ${error.message}`);
    }
  }

  async findAll(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      include: {
        job: true,
        coverLetter: true,
      },
      orderBy: {
        appliedDate: 'desc',
      },
    });
  }

  async findByStage(userId: string, stage: string) {
    return this.prisma.application.findMany({
      where: {
        userId,
        stage: stage as any,
      },
      include: {
        job: true,
        coverLetter: true,
      },
      orderBy: {
        appliedDate: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const application = await this.prisma.application.findFirst({
      where: { id, userId },
      include: {
        job: true,
        coverLetter: true,
      },
    });

    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    return application;
  }

  async update(id: string, userId: string, updateApplicationDto: UpdateApplicationDto) {
    const { jobId, resumeId, coverLetterId } = updateApplicationDto;

    // Verify ownership first
    await this.findOne(id, userId);

    // Verify job belongs to user if being updated
    if (jobId) {
      const job = await this.prisma.job.findFirst({
        where: { id: jobId, userId },
      });
      if (!job) {
        throw new BadRequestException('Job not found or does not belong to user');
      }
    }

    // Verify resume belongs to user if being updated
    if (resumeId) {
      const resume = await this.prisma.resume.findFirst({
        where: { id: resumeId, userId },
      });
      if (!resume) {
        throw new BadRequestException('Resume not found or does not belong to user');
      }
    }

    // Verify coverLetterId belongs to user if being updated
    if (coverLetterId) {
      const template = await this.prisma.coverLetterTemplate.findFirst({
        where: { id: coverLetterId, userId },
      });
      if (!template) {
        throw new BadRequestException('Cover letter template not found or does not belong to user');
      }
    }

    try {
      // Convert appliedDate to Date object if provided
      const updateData: any = { ...updateApplicationDto };
      if (updateData.appliedDate) {
        updateData.appliedDate = new Date(updateData.appliedDate);
      }

      // Auto-set respondedAt when stage becomes INTERVIEW or OFFER (if not already set)
      if (updateData.stage && (updateData.stage === 'INTERVIEW' || updateData.stage === 'OFFER')) {
        const existing = await this.prisma.application.findUnique({ where: { id } });
        if (existing && !existing.respondedAt) {
          updateData.respondedAt = new Date();
        }
      }

      return await this.prisma.application.update({
        where: { id },
        data: updateData,
        include: {
          job: true,
          coverLetter: true,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to update application: ${error.message}`, error.stack);
      throw new InternalServerErrorException(`Failed to update application: ${error.message}`);
    }
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // Verify ownership

    // Use transaction to ensure atomic operation
    return this.prisma.$transaction(async (tx) => {
      // First, soft-delete all interviews for this application
      await tx.interview.updateMany({
        where: { applicationId: id },
        data: { deletedAt: new Date() },
      });

      // Then delete the application
      return tx.application.delete({
        where: { id },
      });
    });
  }
}
