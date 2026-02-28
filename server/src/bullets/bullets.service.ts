import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBulletDto, CreateFromTemplateDto } from './dto/create-bullet.dto';
import { UpdateBulletDto } from './dto/update-bullet.dto';
import { PaginatedResult } from '../common/pagination.dto';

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

  async findAll(userId: string, tagFilters?: string[], page = 1, limit = 20): Promise<PaginatedResult<any>> {
    const where: any = { userId };

    if (tagFilters && tagFilters.length > 0) {
      where.tags = {
        some: {
          name: { in: tagFilters },
        },
      };
    }

    const [bullets, total] = await Promise.all([
      this.prisma.bullet.findMany({
        where,
        include: {
          tags: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.bullet.count({ where }),
    ]);

    return {
      data: bullets,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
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
