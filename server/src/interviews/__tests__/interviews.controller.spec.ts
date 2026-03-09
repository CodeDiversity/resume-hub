import { Test, TestingModule } from '@nestjs/testing';
import { InterviewsController } from '../interviews.controller';
import { InterviewsService } from '../interviews.service';
import { InterviewType, InterviewOutcome } from '@prisma/client';

describe('InterviewsController', () => {
  let controller: InterviewsController;
  let interviewsService: {
    create: jest.Mock;
    findAllByApplication: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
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
    interviewsService = {
      create: jest.fn(),
      findAllByApplication: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [InterviewsController],
      providers: [
        {
          provide: InterviewsService,
          useValue: interviewsService,
        },
      ],
    }).compile();

    controller = module.get<InterviewsController>(InterviewsController);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new interview', async () => {
      interviewsService.create.mockResolvedValue(mockInterview);

      const req = { user: { id: 'user-123' } };
      const result = await controller.create(req, 'app-123', createInterviewDto);

      expect(result).toEqual(mockInterview);
      expect(interviewsService.create).toHaveBeenCalledWith(
        'app-123',
        'user-123',
        createInterviewDto,
      );
    });
  });

  describe('findAll', () => {
    it('should return all interviews for an application', async () => {
      const interviews = [mockInterview];
      interviewsService.findAllByApplication.mockResolvedValue(interviews);

      const req = { user: { id: 'user-123' } };
      const result = await controller.findAll(req, 'app-123');

      expect(result).toEqual(interviews);
      expect(interviewsService.findAllByApplication).toHaveBeenCalledWith(
        'app-123',
        'user-123',
      );
    });
  });

  describe('findOne', () => {
    it('should return a single interview', async () => {
      interviewsService.findOne.mockResolvedValue(mockInterview);

      const req = { user: { id: 'user-123' } };
      const result = await controller.findOne(req, 'app-123', 'interview-123');

      expect(result).toEqual(mockInterview);
      expect(interviewsService.findOne).toHaveBeenCalledWith(
        'interview-123',
        'app-123',
        'user-123',
      );
    });
  });

  describe('update', () => {
    it('should update an interview', async () => {
      const updatedInterview = { ...mockInterview, ...updateInterviewDto };
      interviewsService.update.mockResolvedValue(updatedInterview);

      const req = { user: { id: 'user-123' } };
      const result = await controller.update(
        req,
        'app-123',
        'interview-123',
        updateInterviewDto,
      );

      expect(result).toEqual(updatedInterview);
      expect(interviewsService.update).toHaveBeenCalledWith(
        'interview-123',
        'app-123',
        'user-123',
        updateInterviewDto,
      );
    });
  });

  describe('remove', () => {
    it('should soft-delete an interview', async () => {
      const deletedInterview = { ...mockInterview, deletedAt: new Date() };
      interviewsService.remove.mockResolvedValue(deletedInterview);

      const req = { user: { id: 'user-123' } };
      const result = await controller.remove(req, 'app-123', 'interview-123');

      expect(result).toEqual(deletedInterview);
      expect(interviewsService.remove).toHaveBeenCalledWith(
        'interview-123',
        'app-123',
        'user-123',
      );
    });
  });
});
