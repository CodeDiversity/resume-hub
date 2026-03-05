import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('public/resumes')
export class PublicResumesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(':slug')
  async findPublicBySlug(@Param('slug') slug: string) {
    const resume = await this.prisma.resume.findFirst({
      where: { publicSlug: slug, isPublic: true },
      select: {
        id: true,
        name: true,
        selectedBullets: true,
        sections: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    });

    if (!resume) {
      throw new NotFoundException('Public resume not found');
    }

    return resume;
  }
}
