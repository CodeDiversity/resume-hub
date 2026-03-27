import { Test, TestingModule } from '@nestjs/testing';
import { SmartDefaultsController } from './smart-defaults.controller';
import { SmartDefaultsService } from './smart-defaults.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

describe('SmartDefaultsController', () => {
  let controller: SmartDefaultsController;
  let service: SmartDefaultsService;

  const mockService = {
    getLastUsedSelections: jest.fn(),
    saveLastUsedSelections: jest.fn(),
  };

  const mockRequest = {
    user: { id: 'user-123' },
  };

  // Mock guard that always allows access
  const mockJwtAuthGuard = {
    canActivate: jest.fn().mockReturnValue(true),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await (Test.createTestingModule({
      controllers: [SmartDefaultsController],
      providers: [
        { provide: SmartDefaultsService, useValue: mockService },
        { provide: JwtAuthGuard, useValue: mockJwtAuthGuard },
      ],
    }) as any)
    .overrideGuard(JwtAuthGuard)
    .useValue(mockJwtAuthGuard)
    .compile();

    controller = module.get<SmartDefaultsController>(SmartDefaultsController);
    service = module.get<SmartDefaultsService>(SmartDefaultsService);
  });

  it('GET /selections returns user selections', async () => {
    const mockSelections = { skillIds: ['s1'], projectIds: ['p1'], bulletIds: ['b1'] };
    mockService.getLastUsedSelections.mockResolvedValue(mockSelections);

    const result = await controller.getSelections(mockRequest as any);

    expect(mockService.getLastUsedSelections).toHaveBeenCalledWith('user-123');
    expect(result).toEqual(mockSelections);
  });

  it('POST /selections saves user selections', async () => {
    const dto = { skillIds: ['s1'], projectIds: ['p1'], bulletIds: ['b1'] };
    mockService.saveLastUsedSelections.mockResolvedValue({ userId: 'user-123', ...dto });

    const result = await controller.saveSelections(mockRequest as any, dto);

    expect(mockService.saveLastUsedSelections).toHaveBeenCalledWith('user-123', {
      skillIds: ['s1'],
      projectIds: ['p1'],
      bulletIds: ['b1'],
    });
    expect(result).toEqual({ userId: 'user-123', ...dto });
  });

  it('GET /selections returns null when no selections saved', async () => {
    mockService.getLastUsedSelections.mockResolvedValue(null);

    const result = await controller.getSelections(mockRequest as any);

    expect(result).toBeNull();
  });
});
