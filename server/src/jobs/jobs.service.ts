import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) { }

  async create(userId: string, createJobDto: CreateJobDto) {
    const job = await this.prisma.job.create({
      data: {
        ...createJobDto,
        userId,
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

    const job = await this.prisma.job.update({
      where: { id, userId },
      data: {
        ...jobData,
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
}
