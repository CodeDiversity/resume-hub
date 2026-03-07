import { Injectable } from '@nestjs/common';
import { BulletsService } from '../bullets/bullets.service';
import { PrismaService } from '../prisma/prisma.service';
import { KeywordAnalysis, UserProfile, BulletLibrary } from '../parser/types';
import { ParserEngineService } from '../parser/parser-engine.service';

@Injectable()
export class JobAnalysisOrchestratorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bulletsService: BulletsService,
    private readonly parserEngineService: ParserEngineService,
  ) {}

  async analyzeSavedJobDescription(jobId: string, userId: string): Promise<KeywordAnalysis | null> {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, userId },
    });

    if (!job || !job.jobDescription) {
      return null;
    }

    const [workHistories, projects, skills, education, training, bullets] = await Promise.all([
      this.prisma.workHistory.findMany({ where: { userId }, include: { bullets: true } }),
      this.prisma.project.findMany({ where: { userId } }),
      this.prisma.skill.findMany({ where: { userId } }),
      this.prisma.education.findMany({ where: { userId } }),
      this.prisma.training.findMany({ where: { userId } }),
      this.bulletsService.findAll(userId),
    ]);

    console.log('[JobAnalysis] Profile data fetched:', {
      workHistories: workHistories.length,
      projects: projects.length,
      skills: skills.length,
      education: education.length,
      training: training.length,
      bullets: bullets.length,
    });

    const userProfile: UserProfile = {
      workHistories: workHistories as UserProfile['workHistories'],
      projects: projects as UserProfile['projects'],
      skills: skills as UserProfile['skills'],
      education: education as UserProfile['education'],
      training: training as UserProfile['training'],
    };

    const library: BulletLibrary = {
      bullets: bullets.map((bullet) => ({ id: bullet.id, text: bullet.text })),
    };

    console.log('[JobAnalysis] UserProfile created:', {
      workHistories: userProfile.workHistories.length,
      projects: userProfile.projects.length,
      skills: userProfile.skills.length,
      education: userProfile.education.length,
      training: userProfile.training.length,
    });

    return this.parserEngineService.analyzeJobDescription(job.jobDescription, userProfile, library);
  }
}
