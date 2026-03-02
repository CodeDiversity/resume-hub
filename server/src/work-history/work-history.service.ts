import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkHistoryDto } from './dto/create-work-history.dto';
import { UpdateWorkHistoryDto } from './dto/update-work-history.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class WorkHistoryService {
  constructor(private prisma: PrismaService) { }

  async create(userId: string, createDto: CreateWorkHistoryDto) {
    const startDate = new Date(createDto.startDate);
    const endDate = createDto.endDate ? new Date(createDto.endDate) : null;

    const workHistory = await this.prisma.workHistory.create({
      data: {
        company: createDto.company,
        title: createDto.title,
        startDate,
        endDate,
        location: createDto.location,
        description: createDto.description,
        userId,
      },
    });

    return workHistory;
  }

  async findAll(userId: string) {
    return this.prisma.workHistory.findMany({
      where: { userId },
      orderBy: {
        startDate: 'desc',
      },
      include: {
        bullets: {
          select: {
            id: true,
            text: true,
            strength: true,
          },
        },
      },
    });
  }

  async findOne(id: string, userId: string) {
    const workHistory = await this.prisma.workHistory.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        bullets: {
          select: {
            id: true,
            text: true,
            strength: true,
          },
        },
      },
    });

    return workHistory;
  }

  async update(id: string, userId: string, updateDto: UpdateWorkHistoryDto) {
    // First verify ownership
    const existing = await this.prisma.workHistory.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    // Extract bulletIds if present (for linking bullets)
    const { bulletIds, ...workHistoryData } = updateDto as {
      bulletIds?: string[];
    } & Prisma.WorkHistoryUpdateInput;

    const updated = await this.prisma.workHistory.update({
      where: { id, userId },
      data: {
        ...workHistoryData,
        ...(updateDto.startDate && { startDate: new Date(updateDto.startDate) }),
        ...(updateDto.endDate !== undefined && {
          endDate: updateDto.endDate ? new Date(updateDto.endDate) : null,
        }),
        ...(bulletIds && {
          bullets: {
            set: bulletIds.map((id) => ({ id })),
          },
        }),
      },
      include: {
        bullets: {
          select: {
            id: true,
            text: true,
            strength: true,
          },
        },
      },
    });

    return updated;
  }

  async remove(id: string, userId: string) {
    const workHistory = await this.prisma.workHistory.findFirst({
      where: { id, userId },
    });

    if (!workHistory) {
      return null;
    }

    // Delete the work history (bullets will be automatically unlinked via Prisma)
    await this.prisma.workHistory.delete({
      where: { id, userId },
    });

    return workHistory;
  }

  // Bullet association methods

  async linkBullet(workHistoryId: string, bulletId: string, userId: string) {
    // Verify ownership of work history
    const workHistory = await this.prisma.workHistory.findFirst({
      where: { id: workHistoryId, userId },
    });

    if (!workHistory) {
      return null;
    }

    // Verify ownership of bullet
    const bullet = await this.prisma.bullet.findFirst({
      where: { id: bulletId, userId },
    });

    if (!bullet) {
      return null;
    }

    // Link the bullet
    await this.prisma.workHistory.update({
      where: { id: workHistoryId },
      data: {
        bullets: {
          connect: { id: bulletId },
        },
      },
    });

    return { success: true };
  }

  async unlinkBullet(workHistoryId: string, bulletId: string, userId: string) {
    // Verify ownership of work history
    const workHistory = await this.prisma.workHistory.findFirst({
      where: { id: workHistoryId, userId },
    });

    if (!workHistory) {
      return null;
    }

    // Verify ownership of bullet
    const bullet = await this.prisma.bullet.findFirst({
      where: { id: bulletId, userId },
    });

    if (!bullet) {
      return null;
    }

    // Unlink the bullet
    await this.prisma.workHistory.update({
      where: { id: workHistoryId },
      data: {
        bullets: {
          disconnect: { id: bulletId },
        },
      },
    });

    return { success: true };
  }

  async getBulletsByWorkHistory(workHistoryId: string, userId: string) {
    // Verify ownership of work history
    const workHistory = await this.prisma.workHistory.findFirst({
      where: { id: workHistoryId, userId },
    });

    if (!workHistory) {
      return null;
    }

    const bullets = await this.prisma.bullet.findMany({
      where: {
        workHistories: {
          some: {
            id: workHistoryId,
          },
        },
      },
    });

    return bullets;
  }

  /**
   * Import multiple work history entries
   */
  async importWorkHistory(
    userId: string,
    entries: CreateWorkHistoryDto[],
  ): Promise<{
    imported: any[];
    skipped: { entry: CreateWorkHistoryDto; reason: string }[];
  }> {
    const imported: any[] = [];
    const skipped: { entry: CreateWorkHistoryDto; reason: string }[] = [];

    for (const entry of entries) {
      const startDate = new Date(entry.startDate);
      const endDate = entry.endDate ? new Date(entry.endDate) : null;

      // Create the entry
      const created = await this.prisma.workHistory.create({
        data: {
          company: entry.company,
          title: entry.title,
          startDate,
          endDate,
          location: entry.location,
          description: entry.description,
          userId,
        },
      });

      imported.push(created);
    }

    return { imported, skipped };
  }
}
