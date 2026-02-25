import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createApplicationDto: CreateApplicationDto) {
    return this.prisma.application.create({
      data: {
        ...createApplicationDto,
        userId,
      },
      include: {
        job: true,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      include: {
        job: true,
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
      },
    });

    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    return application;
  }

  async update(id: string, userId: string, updateApplicationDto: UpdateApplicationDto) {
    await this.findOne(id, userId); // Verify ownership

    return this.prisma.application.update({
      where: { id },
      data: updateApplicationDto,
      include: {
        job: true,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // Verify ownership

    return this.prisma.application.delete({
      where: { id },
    });
  }
}
