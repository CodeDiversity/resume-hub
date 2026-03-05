import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { PublicResumesController } from './public-resumes.controller';

describe('PublicResumesController', () => {
  let controller: PublicResumesController;
  let mockPrismaResume: {
    findFirst: jest.Mock;
  };

  const publicResume = {
    id: 'resume-123',
    name: 'Public Resume',
    selectedBullets: ['b-1'],
    sections: [{ title: 'Experience', bulletIds: ['b-1'] }],
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-02T00:00:00.000Z'),
    user: {
      fullName: 'Jane Candidate',
    },
  };

  beforeEach(async () => {
    mockPrismaResume = {
      findFirst: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicResumesController],
      providers: [
        {
          provide: PrismaService,
          useValue: {
            resume: mockPrismaResume,
          },
        },
      ],
    }).compile();

    controller = module.get<PublicResumesController>(PublicResumesController);
    jest.clearAllMocks();
  });

  it('returns a public resume by slug and omits PII fields', async () => {
    mockPrismaResume.findFirst.mockResolvedValue(publicResume);

    const result = await controller.findPublicBySlug('public-slug');

    expect(result).toEqual(publicResume);
    expect(mockPrismaResume.findFirst).toHaveBeenCalledWith({
      where: { publicSlug: 'public-slug', isPublic: true },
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
    expect(result.user).toEqual({ fullName: 'Jane Candidate' });
    expect(result.user).not.toHaveProperty('email');
    expect(result.user).not.toHaveProperty('phone');
    expect(result.user).not.toHaveProperty('city');
    expect(result.user).not.toHaveProperty('state');
  });

  it('throws NotFoundException when slug does not exist', async () => {
    mockPrismaResume.findFirst.mockResolvedValue(null);

    await expect(controller.findPublicBySlug('missing-slug')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws NotFoundException when resume is not public', async () => {
    mockPrismaResume.findFirst.mockResolvedValue(null);

    await expect(controller.findPublicBySlug('private-slug')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
