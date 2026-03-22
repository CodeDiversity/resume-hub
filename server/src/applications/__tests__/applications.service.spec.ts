import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationsService } from '../applications.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { ApplicationStage } from '@prisma/client';

describe('ApplicationsService', () => {
  let service: ApplicationsService;
  let mockPrismaApplication: {
    create: jest.Mock;
    findMany: jest.Mock;
    findFirst: jest.Mock;
    findUnique: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
  let mockPrismaInterview: {
    updateMany: jest.Mock;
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

  const mockApplication = {
    id: 'app-123',
    jobId: 'job-123',
    job: mockJob,
    resumeId: 'resume-123',
    stage: 'APPLIED',
    notes: 'Initial application',
    appliedDate: new Date('2024-01-15'),
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createApplicationDto = {
    jobId: 'job-123',
    stage: 'APPLIED' as ApplicationStage,
    notes: 'Initial application',
    appliedDate: '2024-01-15',
  };

  const updateApplicationDto = {
    stage: 'INTERVIEW' as ApplicationStage,
    notes: 'Got a response',
  };

  beforeEach(async () => {
    mockPrismaApplication = {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockPrismaInterview = {
      updateMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        {
          provide: PrismaService,
          useValue: {
            application: mockPrismaApplication,
            interview: mockPrismaInterview,
            job: {
              findFirst: jest.fn().mockResolvedValue(mockJob), // Mock the job model
            },
            $transaction: jest.fn((callback) => callback({
              application: mockPrismaApplication,
              interview: mockPrismaInterview,
            })),
          },
        },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new application', async () => {
      mockPrismaApplication.create.mockResolvedValue(mockApplication);

      const result = await service.create('user-123', createApplicationDto);

      expect(result).toEqual(mockApplication);
      expect(mockPrismaApplication.create).toHaveBeenCalledWith({
        data: {
          ...createApplicationDto,
          appliedDate: new Date(createApplicationDto.appliedDate),
          userId: 'user-123',
        },
        include: { job: true, coverLetter: true },
      });
    });

    it('should include job in response', async () => {
      mockPrismaApplication.create.mockResolvedValue(mockApplication);

      const result = await service.create('user-123', createApplicationDto);

      expect(result.job).toBeDefined();
      expect(result.job.company).toBe('Tech Corp');
    });
  });

  describe('findAll', () => {
    it('should return all applications for a user', async () => {
      const applications = [mockApplication];
      mockPrismaApplication.findMany.mockResolvedValue(applications);

      const result = await service.findAll('user-123');

      expect(result).toEqual(applications);
      expect(mockPrismaApplication.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        include: { job: true, coverLetter: true },
        orderBy: { appliedDate: 'desc' },
      });
    });

    it('should return empty array if no applications exist', async () => {
      mockPrismaApplication.findMany.mockResolvedValue([]);

      const result = await service.findAll('user-123');

      expect(result).toEqual([]);
    });
  });

  describe('findByStage', () => {
    it('should return applications filtered by stage', async () => {
      const applications = [mockApplication];
      mockPrismaApplication.findMany.mockResolvedValue(applications);

      const result = await service.findByStage('user-123', 'APPLIED');

      expect(result).toEqual(applications);
      expect(mockPrismaApplication.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123', stage: 'APPLIED' },
        include: { job: true, coverLetter: true },
        orderBy: { appliedDate: 'desc' },
      });
    });
  });

  describe('findOne', () => {
    it('should return an application if it belongs to the user', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);

      const result = await service.findOne('app-123', 'user-123');

      expect(result).toEqual(mockApplication);
      expect(mockPrismaApplication.findFirst).toHaveBeenCalledWith({
        where: { id: 'app-123', userId: 'user-123' },
        include: { job: true, coverLetter: true },
      });
    });

    it('should throw NotFoundException if application does not exist', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(null);

      await expect(service.findOne('non-existent', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if application belongs to different user', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(null);

      await expect(service.findOne('app-123', 'other-user')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update an application if it belongs to the user', async () => {
      const updatedApplication = { ...mockApplication, ...updateApplicationDto };
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaApplication.findUnique.mockResolvedValue(mockApplication);
      mockPrismaApplication.update.mockResolvedValue(updatedApplication);

      const result = await service.update('app-123', 'user-123', updateApplicationDto);

      expect(result).toEqual(updatedApplication);
    });

    it('should throw NotFoundException when updating non-existent application', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(null);

      await expect(
        service.update('non-existent', 'user-123', updateApplicationDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete an application if it belongs to the user', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.updateMany.mockResolvedValue({ count: 2 });
      mockPrismaApplication.delete.mockResolvedValue(mockApplication);

      const result = await service.remove('app-123', 'user-123');

      expect(result).toEqual(mockApplication);
      expect(mockPrismaInterview.updateMany).toHaveBeenCalledWith({
        where: { applicationId: 'app-123' },
        data: { deletedAt: expect.any(Date) },
      });
      expect(mockPrismaApplication.delete).toHaveBeenCalledWith({ where: { id: 'app-123' } });
    });

    it('should throw NotFoundException when deleting non-existent application', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(null);

      await expect(service.remove('non-existent', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
