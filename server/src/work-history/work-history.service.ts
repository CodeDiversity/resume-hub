import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkHistoryDto } from './dto/create-work-history.dto';
import { UpdateWorkHistoryDto } from './dto/update-work-history.dto';
import { Prisma } from '@prisma/client';
import { PaginatedResult } from '../common/pagination.dto';

@Injectable()
export class WorkHistoryService {
  constructor(private prisma: PrismaService) { }

  /**
   * Check if dates overlap (exclusive - adjacent dates don't count as overlap)
   * Two ranges overlap if one starts before the other ends AND ends after the other starts
   */
  private doDatesOverlap(
    start1: Date,
    end1: Date | null,
    start2: Date,
    end2: Date | null,
  ): boolean {
    // If either doesn't have an end date (current job), they overlap if the other
    // starts before "now" (or technically, for our use case, before "present")
    if (!end1 || !end2) {
      return false; // Treat "present" as ongoing - don't flag overlap
    }

    // Check if start1 is before end2 AND end1 is after start2
    return start1 < end2 && end1 > start2;
  }

  /**
   * Find overlapping work history entries for a user
   */
  private async findOverlapping(
    userId: string,
    startDate: Date,
    endDate: Date | null,
    excludeId?: string,
  ) {
    return this.prisma.workHistory.findMany({
      where: {
        userId,
        id: excludeId ? { not: excludeId } : undefined,
        OR: [
          {
            // New entry starts during an existing entry
            startDate: { lte: startDate },
            endDate: { gte: startDate },
          },
          {
            // New entry ends during an existing entry
            startDate: { lte: endDate ?? new Date('2099-12-31') },
            endDate: { gte: endDate ?? new Date() },
          },
          {
            // New entry completely contains an existing entry
            startDate: { gte: startDate },
            endDate: { lte: endDate ?? new Date('2099-12-31') },
          },
        ],
      },
    });
  }

  async create(userId: string, createDto: CreateWorkHistoryDto) {
    const startDate = new Date(createDto.startDate);
    const endDate = createDto.endDate ? new Date(createDto.endDate) : null;

    // Check for date overlap
    const overlapping = await this.findOverlapping(userId, startDate, endDate);
    if (overlapping.length > 0) {
      throw new Error(
        'Work history dates overlap with an existing entry. Adjacent dates (end of one = start of next) are allowed.',
      );
    }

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

  async findAll(userId: string, page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where = { userId };
    const [workHistories, total] = await Promise.all([
      this.prisma.workHistory.findMany({
        where,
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.workHistory.count({ where }),
    ]);

    return {
      data: workHistories,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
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

    // Check for date overlap if dates are being updated
    let overlapError: string | null = null;
    if (updateDto.startDate || updateDto.endDate !== undefined) {
      const startDate = updateDto.startDate
        ? new Date(updateDto.startDate)
        : existing.startDate;
      const endDate =
        updateDto.endDate !== undefined
          ? updateDto.endDate
            ? new Date(updateDto.endDate)
            : null
          : existing.endDate;

      const overlapping = await this.findOverlapping(
        userId,
        startDate,
        endDate,
        id,
      );
      if (overlapping.length > 0) {
        overlapError =
          'Work history dates overlap with an existing entry. Adjacent dates (end of one = start of next) are allowed.';
      }
    }

    if (overlapError) {
      throw new Error(overlapError);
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
   * Import multiple work history entries with overlap validation
   */
  async importWorkHistory(
    userId: string,
    entries: CreateWorkHistoryDto[],
  ): Promise<{
    imported: any[];
    skipped: { entry: CreateWorkHistoryDto; reason: string }[];
  }> {
    // Get existing entries for overlap checking
    const existingEntries = await this.prisma.workHistory.findMany({
      where: { userId },
    });

    const imported: any[] = [];
    const skipped: { entry: CreateWorkHistoryDto; reason: string }[] = [];

    for (const entry of entries) {
      const startDate = new Date(entry.startDate);
      const endDate = entry.endDate ? new Date(entry.endDate) : null;

      // Check for overlap with existing entries
      const overlaps = existingEntries.filter((existing) => {
        const existingStart = new Date(existing.startDate);
        const existingEnd = existing.endDate ? new Date(existing.endDate) : null;
        return this.doDatesOverlap(startDate, endDate, existingStart, existingEnd);
      });

      // Also check against entries we just imported
      const importedOverlaps = imported.filter((imp) => {
        const impStart = new Date(imp.startDate);
        const impEnd = imp.endDate ? new Date(imp.endDate) : null;
        return this.doDatesOverlap(startDate, endDate, impStart, impEnd);
      });

      if (overlaps.length > 0 || importedOverlaps.length > 0) {
        skipped.push({
          entry,
          reason: 'Date overlap with existing entry',
        });
        continue;
      }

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
