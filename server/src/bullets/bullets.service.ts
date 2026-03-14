import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBulletDto, CreateFromTemplateDto } from './dto/create-bullet.dto';
import { UpdateBulletDto } from './dto/update-bullet.dto';

@Injectable()
export class BulletsService {
  constructor(private prisma: PrismaService) { }

  async getTemplates() {
    return this.prisma.bulletTemplate.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async createFromTemplate(userId: string, dto: CreateFromTemplateDto) {
    const template = await this.prisma.bulletTemplate.findUnique({
      where: { id: dto.templateId },
    });

    if (!template) {
      throw new NotFoundException(`Template ${dto.templateId} not found`);
    }

    // Construct bullet text from template + user inputs
    const bulletText = `${template.actionPrompt.replace(/\[.*?\]/g, (_, i) => {
      const replacements = {
        '[verb]': dto.action,
        '[project/system]': '',
        '[technology]': dto.action,
        '[size]': dto.action,
        '[problem]': dto.action,
        '[stakeholders]': dto.action,
        '[new approach/technology]': dto.action,
        '[customer/stakeholder type]': dto.action,
        '[system/process]': dto.action,
      };
      return replacements[_] || dto.action;
    })} ${template.resultPrompt.replace(/\[.*?\]/g, () => dto.result)} ${dto.metrics ? template.metricsPrompt.replace(/\[.*?\]/g, () => dto.metrics) : ''}`.replace(/\s+/g, ' ').trim();

    // Build complete bullet text with proper formatting
    let fullText = dto.action;
    if (dto.result) {
      fullText += `, resulting in ${dto.result}`;
    }
    if (dto.metrics) {
      fullText += ` (${dto.metrics})`;
    }

    const createBulletDto: CreateBulletDto = {
      text: fullText,
      strength: 3,
      tags: dto.tags,
    };

    return this.create(userId, createBulletDto);
  }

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
    const { tags, lastUpdatedAt, ...bulletData } = updateBulletDto;

    // First verify ownership
    const existing = await this.prisma.bullet.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return null;
    }

    // Stale check (Optimistic Concurrency Control)
    // If lastUpdatedAt is provided, it must match the database's updatedAt
    if (lastUpdatedAt) {
      const dbUpdatedAt = existing.updatedAt.toISOString();
      if (dbUpdatedAt !== lastUpdatedAt) {
        throw new ConflictException(
          'The bullet has been updated by another process. Please refresh and try again.'
        );
      }
    }

    // Prepare update data
    const updateData: any = { ...bulletData };

    // AI optimization promotion logic
    // If text is changing and this is an AI optimization, we want to ensure originalText is set
    if (bulletData.text && bulletData.text !== existing.text && bulletData.isAiOptimized) {
      updateData.originalText = existing.originalText || existing.text;
    }

    // If tags are being updated, delete old tags and create new ones
    if (tags !== undefined) {
      await this.prisma.bulletTag.deleteMany({
        where: { bulletId: id },
      });
      updateData.tags = {
        create: tags.map((name) => ({ name })),
      };
    }

    const bullet = await this.prisma.bullet.update({
      where: { id },
      data: updateData,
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
