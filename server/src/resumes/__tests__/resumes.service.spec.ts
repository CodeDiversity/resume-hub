import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ResumesService } from '../resumes.service';
import { PrismaService } from '../../prisma/prisma.service';
import { nanoid } from 'nanoid';

jest.mock('nanoid', () => ({
  nanoid: jest.fn(),
}));

describe('ResumesService', () => {
  let service: ResumesService;
  let mockPrismaResume: {
    create: jest.Mock;
    findMany: jest.Mock;
    findFirst: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };

  const mockJob = {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
    location: 'San Francisco',
    remoteStatus: 'REMOTE',
    jobDescription: 'Looking for a React developer',
    jobUrl: 'https://example.com/job',
    dateFound: new Date('2024-01-01'),
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockResume = {
    id: 'resume-123',
    name: 'My Resume',
    userId: 'user-123',
    jobId: 'job-123',
    isPublic: false,
    publicSlug: null,
    templateId: 'classic',
    themeColor: '#333333',
    fontFamily: 'Roboto',
    job: mockJob,
    selectedBullets: ['bullet-1', 'bullet-2'],
    sections: [
      { title: 'Experience', bulletIds: ['bullet-1'] },
      { title: 'Skills', bulletIds: ['bullet-2'] },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createResumeDto = {
    name: 'My Resume',
    jobId: 'job-123',
    selectedBullets: ['bullet-1', 'bullet-2'],
    sections: [
      { title: 'Experience', bulletIds: ['bullet-1'] },
      { title: 'Skills', bulletIds: ['bullet-2'] },
    ],
  };

  const updateResumeDto = {
    name: 'Updated Resume',
    selectedBullets: ['bullet-1', 'bullet-2', 'bullet-3'],
    isPublic: false,
  };

  beforeEach(async () => {
    mockPrismaResume = {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        {
          provide: PrismaService,
          useValue: {
            resume: mockPrismaResume,
          },
        },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new resume', async () => {
      mockPrismaResume.create.mockResolvedValue(mockResume);

      const result = await service.create('user-123', createResumeDto);

      expect(result).toEqual(mockResume);
      expect(mockPrismaResume.create).toHaveBeenCalledWith({
        data: {
          name: 'My Resume',
          userId: 'user-123',
          jobId: 'job-123',
          selectedBullets: ['bullet-1', 'bullet-2'],
          sections: [
            { title: 'Experience', bulletIds: ['bullet-1'] },
            { title: 'Skills', bulletIds: ['bullet-2'] },
          ],
          templateId: 'classic',
          themeColor: '#333333',
          fontFamily: 'Roboto',
        },
        include: { job: true },
      });
    });

    it('should allow creating resume without optional fields', async () => {
      const minimalResume = { ...mockResume, jobId: null, selectedBullets: [], sections: [] };
      mockPrismaResume.create.mockResolvedValue(minimalResume);

      const result = await service.create('user-123', { name: 'Minimal Resume' });

      expect(result).toEqual(minimalResume);
      expect(mockPrismaResume.create).toHaveBeenCalledWith({
        data: {
          name: 'Minimal Resume',
          userId: 'user-123',
          jobId: null,
          selectedBullets: [],
          sections: [],
          templateId: 'classic',
          themeColor: '#333333',
          fontFamily: 'Roboto',
        },
        include: { job: true },
      });
    });

    it('should include job in response', async () => {
      mockPrismaResume.create.mockResolvedValue(mockResume);

      const result = await service.create('user-123', createResumeDto);

      expect(result.job).toBeDefined();
      expect(result.job.company).toBe('Tech Corp');
    });

    it('should create resume with custom template config', async () => {
      const customResume = {
        ...mockResume,
        templateId: 'modern',
        themeColor: '#FF5733',
        fontFamily: 'Open Sans',
      };
      mockPrismaResume.create.mockResolvedValue(customResume);

      const result = await service.create('user-123', {
        name: 'Custom Resume',
        templateId: 'modern',
        themeColor: '#FF5733',
        fontFamily: 'Open Sans',
      });

      expect(result.templateId).toBe('modern');
      expect(result.themeColor).toBe('#FF5733');
      expect(result.fontFamily).toBe('Open Sans');
    });
  });

  describe('findAll', () => {
    it('should return all resumes for a user', async () => {
      const resumes = [mockResume];
      mockPrismaResume.findMany.mockResolvedValue(resumes);

      const result = await service.findAll('user-123');

      expect(result).toEqual(resumes);
      expect(mockPrismaResume.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        include: { job: true },
        orderBy: { updatedAt: 'desc' },
      });
    });

    it('should return empty array if no resumes exist', async () => {
      mockPrismaResume.findMany.mockResolvedValue([]);

      const result = await service.findAll('user-123');

      expect(result).toEqual([]);
    });

    it('should normalize invalid persisted styling to defaults', async () => {
      const invalidResume = {
        ...mockResume,
        templateId: 'invalid-template',
        themeColor: 'not-a-color',
        fontFamily: 'InvalidFont',
      };
      mockPrismaResume.findMany.mockResolvedValue([invalidResume]);

      const result = await service.findAll('user-123');

      expect(result[0].templateId).toBe('classic');
      expect(result[0].themeColor).toBe('#333333');
      expect(result[0].fontFamily).toBe('Roboto');
    });
  });

  describe('findOne', () => {
    it('should return a resume if it belongs to the user', async () => {
      mockPrismaResume.findFirst.mockResolvedValue(mockResume);

      const result = await service.findOne('resume-123', 'user-123');

      expect(result).toEqual(mockResume);
      expect(mockPrismaResume.findFirst).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'user-123' },
        include: { job: true },
      });
    });

    it('should return null if resume does not belong to user', async () => {
      mockPrismaResume.findFirst.mockResolvedValue(null);

      const result = await service.findOne('resume-123', 'other-user');

      expect(result).toBeNull();
    });

    it('should return null if resume does not exist', async () => {
      mockPrismaResume.findFirst.mockResolvedValue(null);

      const result = await service.findOne('non-existent', 'user-123');

      expect(result).toBeNull();
    });

    it('should normalize invalid persisted styling to defaults', async () => {
      const invalidResume = {
        ...mockResume,
        templateId: 'bogus',
        themeColor: '#ZZZZZZ',
        fontFamily: 'UnknownFont',
      };
      mockPrismaResume.findFirst.mockResolvedValue(invalidResume);

      const result = await service.findOne('resume-123', 'user-123');

      expect(result?.templateId).toBe('classic');
      expect(result?.themeColor).toBe('#333333');
      expect(result?.fontFamily).toBe('Roboto');
    });
  });

  describe('update', () => {
    it('should update a resume if it belongs to the user', async () => {
      const updatedResume = { ...mockResume, ...updateResumeDto };
      mockPrismaResume.findFirst.mockResolvedValue(mockResume);
      mockPrismaResume.update.mockResolvedValue(updatedResume);

      const result = await service.update('resume-123', 'user-123', updateResumeDto);

      expect(result).toEqual(updatedResume);
    });

    it('should update all provided fields', async () => {
      const updatedResume = { ...mockResume, name: 'New Name', selectedBullets: ['bullet-1'] };
      mockPrismaResume.findFirst.mockResolvedValue(mockResume);
      mockPrismaResume.update.mockResolvedValue(updatedResume);

      await service.update('resume-123', 'user-123', {
        name: 'New Name',
        selectedBullets: ['bullet-1'],
        isPublic: false,
      });

      const call = mockPrismaResume.update.mock.calls[0][0];
      expect(call.where).toEqual({ id: 'resume-123', userId: 'user-123' });
      expect(call.data.name).toBe('New Name');
      expect(call.data.selectedBullets).toEqual(['bullet-1']);
    });

    it('should update template config when provided', async () => {
      const updatedResume = {
        ...mockResume,
        templateId: 'modern',
        themeColor: '#FF5733',
        fontFamily: 'Open Sans',
      };
      mockPrismaResume.update.mockResolvedValue(updatedResume);

      const result = await service.update('resume-123', 'user-123', {
        isPublic: false,
        templateId: 'modern',
        themeColor: '#FF5733',
        fontFamily: 'Open Sans',
      });

      expect(result.templateId).toBe('modern');
      expect(result.themeColor).toBe('#FF5733');
      expect(result.fontFamily).toBe('Open Sans');

      const call = mockPrismaResume.update.mock.calls[0][0];
      expect(call.data.templateId).toBe('modern');
      expect(call.data.themeColor).toBe('#FF5733');
      expect(call.data.fontFamily).toBe('Open Sans');
    });
  });

  describe('remove', () => {
    it('should delete a resume if it belongs to the user', async () => {
      mockPrismaResume.delete.mockResolvedValue(mockResume);

      const result = await service.remove('resume-123', 'user-123');

      expect(result).toEqual(mockResume);
      expect(mockPrismaResume.delete).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'user-123' },
      });
    });

    it('should return null if resume does not belong to user', async () => {
      mockPrismaResume.delete.mockResolvedValue(null);

      const result = await service.remove('resume-123', 'other-user');

      expect(result).toBeNull();
      expect(mockPrismaResume.delete).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'other-user' },
      });
    });

    it('should return null if resume does not exist', async () => {
      mockPrismaResume.delete.mockResolvedValue(null);

      const result = await service.remove('non-existent', 'user-123');

      expect(result).toBeNull();
    });
  });

  describe('togglePublicVisibility', () => {
    it('should generate and persist a slug when making a private resume public', async () => {
      (nanoid as jest.Mock).mockReturnValue('slug-public');
      const updatedResume = { ...mockResume, isPublic: true, publicSlug: 'slug-public' };
      mockPrismaResume.update.mockResolvedValue(updatedResume);

      const result = await service.togglePublicVisibility('resume-123', 'user-123', true);

      expect(result).toEqual(updatedResume);
      expect(mockPrismaResume.update).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'user-123' },
        data: {
          isPublic: true,
          publicSlug: 'slug-public',
        },
        include: { job: true },
      });
    });

    it('should keep slug unchanged when making a public resume private', async () => {
      const updatedResume = { ...mockResume, isPublic: false, publicSlug: 'existing-slug' };
      mockPrismaResume.update.mockResolvedValue(updatedResume);

      const result = await service.togglePublicVisibility('resume-123', 'user-123', false);

      expect(result).toEqual(updatedResume);
      expect(mockPrismaResume.update).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'user-123' },
        data: { isPublic: false },
        include: { job: true },
      });
    });

    it('should throw not found when non-owner enables sharing', async () => {
      mockPrismaResume.update.mockRejectedValue({ code: 'P2025' });

      await expect(
        service.togglePublicVisibility('resume-123', 'other-user', true),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaResume.update).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'other-user' },
        data: {
          isPublic: true,
          publicSlug: expect.any(String),
        },
        include: { job: true },
      });
    });

    it('should throw not found when non-owner disables sharing', async () => {
      mockPrismaResume.update.mockRejectedValue({ code: 'P2025' });

      await expect(
        service.togglePublicVisibility('resume-123', 'other-user', false),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaResume.update).toHaveBeenCalledWith({
        where: { id: 'resume-123', userId: 'other-user' },
        data: { isPublic: false },
        include: { job: true },
      });
    });

    it('should throw not found when resume does not exist', async () => {
      mockPrismaResume.update.mockRejectedValue({ code: 'P2025' });

      await expect(
        service.togglePublicVisibility('missing-resume', 'user-123', true),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaResume.update).toHaveBeenCalledWith({
        where: { id: 'missing-resume', userId: 'user-123' },
        data: {
          isPublic: true,
          publicSlug: expect.any(String),
        },
        include: { job: true },
      });
    });

    it('retries slug generation up to 3 times when Prisma returns P2002 collisions', async () => {
      (nanoid as jest.Mock)
        .mockReturnValueOnce('dup-slug-1')
        .mockReturnValueOnce('dup-slug-2')
        .mockReturnValueOnce('good-slug');
      const collisionError = { code: 'P2002' };
      const updatedResume = { ...mockResume, isPublic: true, publicSlug: 'good-slug' };
      mockPrismaResume.update
        .mockRejectedValueOnce(collisionError)
        .mockRejectedValueOnce(collisionError)
        .mockResolvedValueOnce(updatedResume);

      const result = await service.togglePublicVisibility('resume-123', 'user-123', true);

      expect(result).toEqual(updatedResume);
      expect(mockPrismaResume.update).toHaveBeenCalledTimes(3);
      expect(nanoid).toHaveBeenCalledTimes(3);
      for (const call of mockPrismaResume.update.mock.calls) {
        expect(call[0].where).toEqual({ id: 'resume-123', userId: 'user-123' });
      }
    });
  });
});
