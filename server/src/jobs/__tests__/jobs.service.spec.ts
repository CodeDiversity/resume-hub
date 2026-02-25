import { Test, TestingModule } from '@nestjs/testing';
import { JobsService } from '../jobs.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateJobDto } from '../dto/create-job.dto';
import { UpdateJobDto } from '../dto/update-job.dto';

describe('JobsService', () => {
  let service: JobsService;
  let mockPrismaJob: {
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

  const createJobDto: CreateJobDto = {
    company: 'Tech Corp',
    title: 'Software Engineer',
    location: 'San Francisco',
    remoteStatus: 'REMOTE',
    jobDescription: 'Looking for a React developer',
    jobUrl: 'https://example.com/job',
  };

  const updateJobDto: UpdateJobDto = {
    company: 'Updated Corp',
    title: 'Senior Software Engineer',
  };

  beforeEach(async () => {
    mockPrismaJob = {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        {
          provide: PrismaService,
          useValue: {
            job: mockPrismaJob,
          },
        },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new job', async () => {
      mockPrismaJob.create.mockResolvedValue(mockJob);

      const result = await service.create('user-123', createJobDto);

      expect(result).toEqual(mockJob);
      expect(mockPrismaJob.create).toHaveBeenCalledWith({
        data: {
          ...createJobDto,
          userId: 'user-123',
          dateFound: expect.any(Date),
        },
      });
    });

    it('should use current date when dateFound is not provided', async () => {
      mockPrismaJob.create.mockResolvedValue(mockJob);

      await service.create('user-123', { company: 'Test', title: 'Dev' });

      const call = mockPrismaJob.create.mock.calls[0][0];
      expect(call.data.dateFound).toBeInstanceOf(Date);
    });
  });

  describe('findAll', () => {
    it('should return all jobs for a user', async () => {
      const jobs = [mockJob];
      mockPrismaJob.findMany.mockResolvedValue(jobs);

      const result = await service.findAll('user-123');

      expect(result).toEqual(jobs);
      expect(mockPrismaJob.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        orderBy: { dateFound: 'desc' },
      });
    });

    it('should return empty array if no jobs exist', async () => {
      mockPrismaJob.findMany.mockResolvedValue([]);

      const result = await service.findAll('user-123');

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a job if it belongs to the user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);

      const result = await service.findOne('job-123', 'user-123');

      expect(result).toEqual(mockJob);
      expect(mockPrismaJob.findFirst).toHaveBeenCalledWith({
        where: { id: 'job-123', userId: 'user-123' },
      });
    });

    it('should return null if job does not belong to user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.findOne('job-123', 'other-user');

      expect(result).toBeNull();
    });

    it('should return null if job does not exist', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.findOne('non-existent', 'user-123');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a job if it belongs to the user', async () => {
      const updatedJob = { ...mockJob, ...updateJobDto };
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockPrismaJob.update.mockResolvedValue(updatedJob);

      const result = await service.update('job-123', 'user-123', updateJobDto);

      expect(result).toEqual(updatedJob);
    });

    it('should return null if job does not belong to user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.update('job-123', 'other-user', updateJobDto);

      expect(result).toBeNull();
      expect(mockPrismaJob.update).not.toHaveBeenCalled();
    });

    it('should convert dateFound string to Date', async () => {
      const updatedJob = { ...mockJob, dateFound: new Date('2024-06-01') };
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockPrismaJob.update.mockResolvedValue(updatedJob);

      await service.update('job-123', 'user-123', { dateFound: '2024-06-01' });

      const call = mockPrismaJob.update.mock.calls[0][0];
      expect(call.data.dateFound).toBeInstanceOf(Date);
    });
  });

  describe('remove', () => {
    it('should delete a job if it belongs to the user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(mockJob);
      mockPrismaJob.delete.mockResolvedValue(mockJob);

      const result = await service.remove('job-123', 'user-123');

      expect(result).toEqual(mockJob);
      expect(mockPrismaJob.delete).toHaveBeenCalledWith({ where: { id: 'job-123' } });
    });

    it('should return null if job does not belong to user', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.remove('job-123', 'other-user');

      expect(result).toBeNull();
      expect(mockPrismaJob.delete).not.toHaveBeenCalled();
    });

    it('should return null if job does not exist', async () => {
      mockPrismaJob.findFirst.mockResolvedValue(null);

      const result = await service.remove('non-existent', 'user-123');

      expect(result).toBeNull();
    });
  });
});
