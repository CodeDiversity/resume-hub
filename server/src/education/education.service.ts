import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';

@Injectable()
export class EducationService {
  constructor(private prisma: PrismaService) { }

  async create(userId: string, createDto: CreateEducationDto) {
    const education = await this.prisma.education.create({
      data: {
        institution: createDto.institution,
        degree: createDto.degree,
        fieldOfStudy: createDto.fieldOfStudy,
        startDate: new Date(createDto.startDate),
        endDate: createDto.endDate ? new Date(createDto.endDate) : null,
        gpa: createDto.gpa,
        honors: createDto.honors,
        description: createDto.description,
        userId,
      },
    });

    return education;
  }

  async findAll(userId: string) {
    return this.prisma.education.findMany({
      where: { userId },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const education = await this.prisma.education.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!education) {
      throw new NotFoundException(`Education entry with ID ${id} not found`);
    }

    return education;
  }

  async update(id: string, userId: string, updateDto: UpdateEducationDto) {
    // First verify ownership
    const existing = await this.prisma.education.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundException(`Education entry with ID ${id} not found`);
    }

    const updated = await this.prisma.education.update({
      where: { id, userId },
      data: {
        ...(updateDto.institution && { institution: updateDto.institution }),
        ...(updateDto.degree && { degree: updateDto.degree }),
        ...(updateDto.fieldOfStudy && { fieldOfStudy: updateDto.fieldOfStudy }),
        ...(updateDto.startDate && { startDate: new Date(updateDto.startDate) }),
        ...(updateDto.endDate !== undefined && {
          endDate: updateDto.endDate ? new Date(updateDto.endDate) : null,
        }),
        ...(updateDto.gpa !== undefined && { gpa: updateDto.gpa }),
        ...(updateDto.honors !== undefined && { honors: updateDto.honors }),
        ...(updateDto.description !== undefined && { description: updateDto.description }),
      },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const education = await this.prisma.education.findFirst({
      where: { id, userId },
    });

    if (!education) {
      throw new NotFoundException(`Education entry with ID ${id} not found`);
    }

    await this.prisma.education.delete({
      where: { id, userId },
    });

    return education;
  }
}
