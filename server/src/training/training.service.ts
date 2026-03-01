import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTrainingDto } from './dto/create-training.dto';
import { UpdateTrainingDto } from './dto/update-training.dto';

@Injectable()
export class TrainingService {
  constructor(private prisma: PrismaService) { }

  async create(userId: string, createDto: CreateTrainingDto) {
    const training = await this.prisma.training.create({
      data: {
        courseName: createDto.courseName,
        provider: createDto.provider,
        startDate: new Date(createDto.startDate),
        endDate: createDto.endDate ? new Date(createDto.endDate) : null,
        credential: createDto.credential,
        description: createDto.description,
        userId,
      },
    });

    return training;
  }

  async findAll(userId: string) {
    return this.prisma.training.findMany({
      where: { userId },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const training = await this.prisma.training.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!training) {
      throw new NotFoundException(`Training entry with ID ${id} not found`);
    }

    return training;
  }

  async update(id: string, userId: string, updateDto: UpdateTrainingDto) {
    // First verify ownership
    const existing = await this.prisma.training.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException(`Training entry with ID ${id} not found`);
    }

    const updated = await this.prisma.training.update({
      where: { id, userId },
      data: {
        ...(updateDto.courseName && { courseName: updateDto.courseName }),
        ...(updateDto.provider && { provider: updateDto.provider }),
        ...(updateDto.startDate && { startDate: new Date(updateDto.startDate) }),
        ...(updateDto.endDate !== undefined && {
          endDate: updateDto.endDate ? new Date(updateDto.endDate) : null,
        }),
        ...(updateDto.credential !== undefined && { credential: updateDto.credential }),
        ...(updateDto.description !== undefined && { description: updateDto.description }),
      },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const training = await this.prisma.training.findFirst({
      where: { id, userId },
    });

    if (!training) {
      throw new NotFoundException(`Training entry with ID ${id} not found`);
    }

    await this.prisma.training.delete({
      where: { id, userId },
    });

    return training;
  }
}
