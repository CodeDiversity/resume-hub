import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('public/resumes')
export class PublicResumesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(':slug')
  async findPublicBySlug(@Param('slug') slug: string) {
    const resume = await this.prisma.resume.findFirst({
      where: { publicSlug: slug, isPublic: true },
      select: {
        id: true,
        name: true,
        userId: true,
        selectedBullets: true,
        sections: true,
        templateId: true,
        themeColor: true,
        fontFamily: true,
        createdAt: true,
        updatedAt: true,
        // Resume-owned header fields (Phase 88)
        headerDisplayName: true,
        headerTitle: true,
        headerEmail: true,
        headerPhone: true,
        headerLinkedIn: true,
        headerWebsite: true,
        headerLocation: true,
        job: {
          select: {
            id: true,
            company: true,
            title: true,
          },
        },
        user: {
          select: {
            // Deprecated: public resumes now use resume-owned header fields instead
          },
        },
      },
    });

    if (!resume) {
      throw new NotFoundException('Public resume not found');
    }

    const [bullets, workHistory, projects, skills, education, training] = await Promise.all([
      this.prisma.bullet.findMany({
        where: { userId: resume.userId },
        select: {
          id: true,
          text: true,
          strength: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.workHistory.findMany({
        where: { userId: resume.userId },
        include: {
          bullets: {
            select: {
              id: true,
              text: true,
              strength: true,
            },
          },
        },
      }),
      this.prisma.project.findMany({
        where: { userId: resume.userId },
      }),
      this.prisma.skill.findMany({
        where: { userId: resume.userId },
      }),
      this.prisma.education.findMany({
        where: { userId: resume.userId },
      }),
      this.prisma.training.findMany({
        where: { userId: resume.userId },
      }),
    ]);

    return {
      ...resume,
      bullets,
      workHistory,
      projects,
      skills,
      education,
      training,
    };
  }
}
