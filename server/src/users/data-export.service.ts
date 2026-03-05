import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { stripMetadata } from './utils/metadata-stripper.util';

@Injectable()
export class DataExportService {
  constructor(private prisma: PrismaService) {}

  /**
   * Aggregates and cleans all user data for portable export.
   * Removes internal database IDs and timestamps.
   * 
   * @param userId The unique ID of the user to export
   * @returns A clean, portable object of the user's data
   */
  async exportUserData(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        bullets: {
          include: {
            tags: true,
          },
        },
        jobs: true,
        applications: {
          include: {
            job: {
              select: {
                company: true,
                title: true,
              }
            }
          }
        },
        resumes: true,
        workHistories: {
          include: {
            bullets: {
              include: {
                tags: true,
              }
            }
          }
        },
        projects: true,
        skills: true,
        education: true,
        training: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prepare a structured export object
    // We want it to be relatively flat and intuitive
    const rawData = {
      profile: {
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        linkedInUrl: user.linkedInUrl,
        portfolioUrl: user.portfolioUrl,
        city: user.city,
        state: user.state,
      },
      bullets: user.bullets,
      jobs: user.jobs,
      applications: user.applications,
      resumes: user.resumes,
      workHistories: user.workHistories,
      projects: user.projects,
      skills: user.skills,
      education: user.education,
      training: user.training,
    };

    // Strip internal metadata recursively
    // We include specific fields to strip that are common across models
    return stripMetadata(rawData, [
      'id',
      'userId',
      'jobId',
      'resumeId',
      'bulletId',
      'createdAt',
      'updatedAt',
      'password',
    ]);
  }
}
