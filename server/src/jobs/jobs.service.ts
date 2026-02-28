import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { PaginatedResult } from '../common/pagination.dto';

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

  async findAll(userId: string, page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where = { userId };
    const [jobs, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        orderBy: {
          dateFound: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.job.count({ where }),
    ]);

    return {
      data: jobs,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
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
