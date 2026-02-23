import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBulletDto } from './dto/create-bullet.dto';
import { UpdateBulletDto } from './dto/update-bullet.dto';

@Injectable()
export class BulletsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createBulletDto: CreateBulletDto) {
    const { tags, ...bulletData } = createBulletDto;

    const bullet = await this.prisma.bullet.create({
      data: {
        ...bulletData,
        strength: bulletData.strength || 3,
        userId,
        tags: tags
          ? {
              create: tags.map((name) => ({ name })),
            }
          : undefined,
      },
      include: {
        tags: true,
      },
    });

    return bullet;
  }

  async findAll(userId: string, tagFilters?: string[]) {
    const where: any = { userId };

    if (tagFilters && tagFilters.length > 0) {
      where.tags = {
        some: {
          name: { in: tagFilters },
        },
      };
    }

    const bullets = await this.prisma.bullet.findMany({
      where,
      include: {
        tags: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return bullets;
  }

  async findOne(id: string, userId: string) {
    const bullet = await this.prisma.bullet.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        tags: true,
      },
    });

    return bullet;
  }

  async update(id: string, userId: string, updateBulletDto: UpdateBulletDto) {
    const { tags, ...bulletData } = updateBulletDto;

    // First verify ownership
    const existing = await this.prisma.bullet.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    // If tags are being updated, delete old tags and create new ones
    if (tags !== undefined) {
      await this.prisma.bulletTag.deleteMany({
        where: { bulletId: id },
      });
    }

    const bullet = await this.prisma.bullet.update({
      where: { id },
      data: {
        ...bulletData,
        ...(tags && {
          tags: {
            create: tags.map((name) => ({ name })),
          },
        }),
      },
      include: {
        tags: true,
      },
    });

    return bullet;
  }

  async remove(id: string, userId: string) {
    const bullet = await this.prisma.bullet.findFirst({
      where: { id, userId },
    });

    if (!bullet) {
      return null;
    }

    await this.prisma.bullet.delete({
      where: { id },
    });

    return bullet;
  }

  async findByTags(userId: string, tags: string[]) {
    return this.findAll(userId, tags);
  }
}
