import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';

@Injectable()
export class InterviewsService {
  private readonly logger = new Logger(InterviewsService.name);

  constructor(private prisma: PrismaService) {}

  async create(applicationId: string, userId: string, dto: CreateInterviewDto) {
    // Verify application belongs to user
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, userId },
    });

    if (!application) {
      throw new BadRequestException('Application not found or does not belong to user');
    }

    try {
      // Use transaction to get max roundNumber and create interview atomically
      const result = await this.prisma.$transaction(async (tx) => {
        // Find max roundNumber for this application
        const maxRound = await tx.interview.aggregate({
          where: { applicationId },
          _max: { roundNumber: true },
        });

        const nextRound = (maxRound._max.roundNumber ?? 0) + 1;

        // Convert date string to Date object
        const scheduledDate = new Date(dto.scheduledDate);

        return await tx.interview.create({
          data: {
            applicationId,
            type: dto.type,
            interviewer: dto.interviewer,
            interviewerEmail: dto.interviewerEmail,
            scheduledDate,
            roundNumber: nextRound,
            outcome: dto.outcome,
            notes: dto.notes,
          },
          include: {
            application: {
              include: { job: true },
            },
          },
        });
      });

      return result;
    } catch (error) {
      this.logger.error(`Failed to create interview: ${error.message}`, error.stack);
      throw new InternalServerErrorException(`Failed to create interview: ${error.message}`);
    }
  }

  async findAllByApplication(applicationId: string, userId: string) {
    // Verify application belongs to user
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, userId },
    });

    if (!application) {
      throw new NotFoundException('Application not found or does not belong to user');
    }

    return this.prisma.interview.findMany({
      where: {
        applicationId,
        deletedAt: null,
      },
      orderBy: {
        scheduledDate: 'desc',
      },
    });
  }

  async findOne(id: string, applicationId: string, userId: string) {
    // Verify application belongs to user
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, userId },
    });

    if (!application) {
      throw new NotFoundException('Application not found or does not belong to user');
    }

    const interview = await this.prisma.interview.findFirst({
      where: {
        id,
        applicationId,
        deletedAt: null,
      },
    });

    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }

    return interview;
  }

  async update(id: string, applicationId: string, userId: string, dto: UpdateInterviewDto) {
    // Verify interview exists and belongs to user's application
    await this.findOne(id, applicationId, userId);

    try {
      // Convert scheduledDate to Date object if provided
      const updateData: any = { ...dto };
      if (updateData.scheduledDate) {
        updateData.scheduledDate = new Date(updateData.scheduledDate);
      }

      return await this.prisma.interview.update({
        where: { id },
        data: updateData,
      });
    } catch (error) {
      this.logger.error(`Failed to update interview: ${error.message}`, error.stack);
      throw new InternalServerErrorException(`Failed to update interview: ${error.message}`);
    }
  }

  async remove(id: string, applicationId: string, userId: string) {
    // Verify interview exists and belongs to user's application
    await this.findOne(id, applicationId, userId);

    // Soft delete - set deletedAt timestamp
    return this.prisma.interview.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async cascadeDelete(applicationId: string) {
    // Hard delete all interviews for an application (called when application is deleted)
    // Note: Due to onDelete: Cascade on the relation, Prisma will handle this automatically
    // This method is kept for explicit cascade operations if needed
    return this.prisma.interview.deleteMany({
      where: { applicationId },
    });
  }

  async findAllForUser(userId: string) {
    // Get all interviews for a user by joining with applications
    // First get all application IDs for this user, then find interviews
    const userApplications = await this.prisma.application.findMany({
      where: {
        userId,
      },
      select: { id: true },
    });

    const applicationIds = userApplications.map((app) => app.id);

    return this.prisma.interview.findMany({
      where: {
        applicationId: { in: applicationIds },
        deletedAt: null, // Exclude soft-deleted interviews
      },
      select: {
        id: true,
        applicationId: true,
        roundNumber: true,
        type: true,
        interviewer: true,
        interviewerEmail: true,
        scheduledDate: true,
        outcome: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        scheduledDate: 'desc',
      },
    });
  }
}
