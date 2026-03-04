import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { ParserService } from '../parser/parser.service';

@Injectable()
export class JobsService {
  constructor(
    private prisma: PrismaService,
    private parserService: ParserService,
  ) { }

  async create(userId: string, createJobDto: CreateJobDto) {
    const { jobDescription } = createJobDto;
    const keywords = jobDescription ? this.parserService.extractKeywords(jobDescription) : [];

    const job = await this.prisma.job.create({
      data: {
        ...createJobDto,
        userId,
        keywords: keywords as any,
        dateFound: createJobDto.dateFound ? new Date(createJobDto.dateFound) : new Date(),
      },
    });

    return job;
  }

  async findAll(userId: string) {
    const jobs = await this.prisma.job.findMany({
      where: {
        userId,
      },
      orderBy: {
        dateFound: 'desc',
      },
    });

    return jobs;
  }

  async findOne(id: string, userId: string) {
    const job = await this.prisma.job.findFirst({
      where: {
        id,
        userId,
      },
    });

    return job;
  }

  async update(id: string, userId: string, updateJobDto: UpdateJobDto) {
    // First verify ownership
    const existing = await this.prisma.job.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    const { dateFound, ...jobData } = updateJobDto;
    const { jobDescription } = jobData;

    let keywordsUpdate = {};
    if (jobDescription !== undefined) {
      const keywords = jobDescription ? this.parserService.extractKeywords(jobDescription) : [];
      keywordsUpdate = { keywords: keywords as any };
    }

    const job = await this.prisma.job.update({
      where: { id, userId },
      data: {
        ...jobData,
        ...keywordsUpdate,
        ...(dateFound && { dateFound: new Date(dateFound) }),
      },
    });

    return job;
  }

  async remove(id: string, userId: string) {
    const job = await this.prisma.job.findFirst({
      where: { id, userId },
    });

    if (!job) {
      return null;
    }

    await this.prisma.job.delete({
      where: { id, userId },
    });

    return job;
  }

  async analyzeJob(id: string, userId: string) {
    const job = await this.prisma.job.findFirst({
      where: { id, userId },
    });

    if (!job || !job.jobDescription) {
      return null;
    }

    // Fetch full user profile and bullet library
    const [workHistories, projects, skills, education, training, bullets] = await Promise.all([
      this.prisma.workHistory.findMany({ where: { userId } }),
      this.prisma.project.findMany({ where: { userId } }),
      this.prisma.skill.findMany({ where: { userId } }),
      this.prisma.education.findMany({ where: { userId } }),
      this.prisma.training.findMany({ where: { userId } }),
      this.prisma.bullet.findMany({ where: { userId } }),
    ]);

    const userProfile = {
      workHistories,
      projects,
      skills,
      education,
      training,
    };

    const library = {
      bullets: bullets.map(b => ({ id: b.id, text: b.text })),
    };

    return this.parserService.analyzeJobDescription(job.jobDescription, userProfile as any, library);
  }
}
