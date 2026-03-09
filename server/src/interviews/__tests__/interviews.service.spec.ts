import { Test, TestingModule } from '@nestjs/testing';
import { InterviewsService } from '../interviews.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { InterviewType, InterviewOutcome } from '@prisma/client';

describe('InterviewsService', () => {
  let service: InterviewsService;
  let mockPrismaInterview: {
    create: jest.Mock;
    findMany: jest.Mock;
    findFirst: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    deleteMany: jest.Mock;
    aggregate: jest.Mock;
  };
  let mockPrismaApplication: {
    findFirst: jest.Mock;
  };

  const mockApplication = {
    id: 'app-123',
    jobId: 'job-123',
    resumeId: 'resume-123',
    stage: 'INTERVIEW',
    notes: 'In interview stage',
    appliedDate: new Date('2024-01-15'),
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
    job: {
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
    },
  };

  const mockInterview = {
    id: 'interview-123',
    applicationId: 'app-123',
    type: 'PHONE_SCREEN' as InterviewType,
    interviewer: 'John Doe',
    scheduledDate: new Date('2024-02-01'),
    roundNumber: 1,
    outcome: null,
    notes: 'Initial phone screen',
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    application: mockApplication,
  };

  const createInterviewDto = {
    type: 'PHONE_SCREEN' as InterviewType,
    interviewer: 'John Doe',
    scheduledDate: '2024-02-01',
    notes: 'Initial phone screen',
  };

  const updateInterviewDto = {
    type: 'ONSITE' as InterviewType,
    outcome: 'PASSED' as InterviewOutcome,
    notes: 'Passed the phone screen',
  };

  beforeEach(async () => {
    mockPrismaInterview = {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      aggregate: jest.fn(),
    };

    mockPrismaApplication = {
      findFirst: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InterviewsService,
        {
          provide: PrismaService,
          useValue: {
            interview: mockPrismaInterview,
            application: mockPrismaApplication,
            $transaction: jest.fn((callback) => callback({
              interview: mockPrismaInterview,
              application: mockPrismaApplication,
            })),
          },
        },
      ],
    }).compile();

    service = module.get<InterviewsService>(InterviewsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new interview with auto-incremented round number', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.aggregate.mockResolvedValue({ _max: { roundNumber: 0 } });
      mockPrismaInterview.create.mockResolvedValue(mockInterview);

      const result = await service.create('app-123', 'user-123', createInterviewDto);

      expect(result).toEqual(mockInterview);
      expect(mockPrismaInterview.create).toHaveBeenCalledWith({
        data: {
          applicationId: 'app-123',
          type: createInterviewDto.type,
          interviewer: createInterviewDto.interviewer,
          scheduledDate: new Date(createInterviewDto.scheduledDate),
          roundNumber: 1,
          outcome: undefined,
          notes: createInterviewDto.notes,
        },
        include: {
          application: {
            include: { job: true },
          },
        },
      });
    });

    it('should auto-increment round number based on existing interviews', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.aggregate.mockResolvedValue({ _max: { roundNumber: 2 } });
      mockPrismaInterview.create.mockResolvedValue({ ...mockInterview, roundNumber: 3 });

      const result = await service.create('app-123', 'user-123', createInterviewDto);

      expect(result.roundNumber).toBe(3);
    });

    it('should throw BadRequestException if application does not belong to user', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(null);

      await expect(
        service.create('app-123', 'other-user', createInterviewDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAllByApplication', () => {
    it('should return all interviews for an application ordered by date DESC', async () => {
      const interviews = [mockInterview];
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findMany.mockResolvedValue(interviews);

      const result = await service.findAllByApplication('app-123', 'user-123');

      expect(result).toEqual(interviews);
      expect(mockPrismaInterview.findMany).toHaveBeenCalledWith({
        where: {
          applicationId: 'app-123',
          deletedAt: null,
        },
        orderBy: {
          scheduledDate: 'desc',
        },
      });
    });

    it('should exclude soft-deleted interviews', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findMany.mockResolvedValue([]);

      await service.findAllByApplication('app-123', 'user-123');

      expect(mockPrismaInterview.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            deletedAt: null,
          }),
        }),
      );
    });

    it('should throw NotFoundException if application does not belong to user', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(null);

      await expect(
        service.findAllByApplication('app-123', 'other-user'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should return a single interview', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findFirst.mockResolvedValue(mockInterview);

      const result = await service.findOne('interview-123', 'app-123', 'user-123');

      expect(result).toEqual(mockInterview);
    });

    it('should throw NotFoundException if interview does not exist', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne('non-existent', 'app-123', 'user-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an interview', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findFirst.mockResolvedValue(mockInterview);
      const updatedInterview = { ...mockInterview, ...updateInterviewDto };
      mockPrismaInterview.update.mockResolvedValue(updatedInterview);

      const result = await service.update(
        'interview-123',
        'app-123',
        'user-123',
        updateInterviewDto,
      );

      expect(result).toEqual(updatedInterview);
      expect(mockPrismaInterview.update).toHaveBeenCalledWith({
        where: { id: 'interview-123' },
        data: expect.objectContaining({
          type: updateInterviewDto.type,
          outcome: updateInterviewDto.outcome,
          notes: updateInterviewDto.notes,
        }),
      });
    });

    it('should throw NotFoundException when updating non-existent interview', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findFirst.mockResolvedValue(null);

      await expect(
        service.update('non-existent', 'app-123', 'user-123', updateInterviewDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft-delete an interview', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findFirst.mockResolvedValue(mockInterview);
      const deletedInterview = { ...mockInterview, deletedAt: new Date() };
      mockPrismaInterview.update.mockResolvedValue(deletedInterview);

      const result = await service.remove('interview-123', 'app-123', 'user-123');

      expect(result.deletedAt).toBeDefined();
      expect(mockPrismaInterview.update).toHaveBeenCalledWith({
        where: { id: 'interview-123' },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('should throw NotFoundException when deleting non-existent interview', async () => {
      mockPrismaApplication.findFirst.mockResolvedValue(mockApplication);
      mockPrismaInterview.findFirst.mockResolvedValue(null);

      await expect(
        service.remove('non-existent', 'app-123', 'user-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('cascadeDelete', () => {
    it('should delete all interviews for an application', async () => {
      mockPrismaInterview.deleteMany.mockResolvedValue({ count: 3 });

      const result = await service.cascadeDelete('app-123');

      expect(result).toEqual({ count: 3 });
      expect(mockPrismaInterview.deleteMany).toHaveBeenCalledWith({
        where: { applicationId: 'app-123' },
      });
    });
  });
});
