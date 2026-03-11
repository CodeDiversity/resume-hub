import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { PublicResumesController } from './public-resumes.controller';

describe('PublicResumesController', () => {
  let controller: PublicResumesController;
  let mockPrismaResume: {
    findFirst: jest.Mock;
  };
  let mockPrisma: {
    resume: { findFirst: jest.Mock };
    bullet: { findMany: jest.Mock };
    workHistory: { findMany: jest.Mock };
    project: { findMany: jest.Mock };
    skill: { findMany: jest.Mock };
    education: { findMany: jest.Mock };
    training: { findMany: jest.Mock };
  };

  const publicResume = {
    id: 'resume-123',
    name: 'Public Resume',
    userId: 'user-123',
    selectedBullets: ['b-1'],
    sections: [{ title: 'Experience', bulletIds: ['b-1'] }],
    templateId: 'modern',
    themeColor: '#2563eb',
    fontFamily: 'Inter',
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-02T00:00:00.000Z'),
    job: {
      id: 'job-1',
      company: 'Acme',
      title: 'Engineer',
    },
    user: {
      fullName: 'Jane Candidate',
      email: 'jane@example.com',
    },
  };

  beforeEach(async () => {
    mockPrismaResume = {
      findFirst: jest.fn(),
    };
    mockPrisma = {
      resume: mockPrismaResume,
      bullet: { findMany: jest.fn().mockResolvedValue([]) },
      workHistory: { findMany: jest.fn().mockResolvedValue([]) },
      project: { findMany: jest.fn().mockResolvedValue([]) },
      skill: { findMany: jest.fn().mockResolvedValue([]) },
      education: { findMany: jest.fn().mockResolvedValue([]) },
      training: { findMany: jest.fn().mockResolvedValue([]) },
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicResumesController],
      providers: [
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    controller = module.get<PublicResumesController>(PublicResumesController);
    jest.clearAllMocks();
  });

  it('returns a public resume by slug and omits PII fields', async () => {
    mockPrismaResume.findFirst.mockResolvedValue(publicResume);

    const result = await controller.findPublicBySlug('public-slug');

    expect(result).toEqual({
      ...publicResume,
      bullets: [],
      workHistory: [],
      projects: [],
      skills: [],
      education: [],
      training: [],
    });
    expect(mockPrismaResume.findFirst).toHaveBeenCalledWith({
      where: { publicSlug: 'public-slug', isPublic: true },
      select: {
        id: true,
        name: true,
        userId: true,
        selectedBullets: true,
        sections: true,
        templateId: true,
        themeColor: true,
        fontFamily: true,
        createdAt: true,
        updatedAt: true,
        job: {
          select: {
            id: true,
            company: true,
            title: true,
          },
        },
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });
    expect(mockPrisma.bullet.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-123' },
      select: {
        id: true,
        text: true,
        strength: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    expect(result.user).toEqual({ fullName: 'Jane Candidate', email: 'jane@example.com' });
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
