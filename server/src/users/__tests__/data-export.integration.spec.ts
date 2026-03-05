import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../users.controller';
import { DataExportService } from '../data-export.service';
import { UsersService } from '../users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StreamableFile } from '@nestjs/common';

describe('Data Export (Integration)', () => {
  let controller: UsersController;
  let dataExportService: DataExportService;
  let prisma: any;
  let userId: string;
  let mockUserData: any;

  const mockPrisma = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      deleteMany: jest.fn(),
    },
    $disconnect: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        DataExportService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: UsersService,
          useValue: {}, // Mock UsersService since we only test export
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    dataExportService = module.get<DataExportService>(DataExportService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    userId = 'export-test-id';
    
    mockUserData = {
      id: userId,
      email: 'export-test@example.com',
      fullName: 'Export Tester',
      password: 'password123',
      city: 'New York',
      state: 'NY',
      bullets: [
        { id: 'b1', text: 'Bullet 1', userId },
        { id: 'b2', text: 'Bullet 2', userId },
      ],
      jobs: [
        { id: 'j1', company: 'Test Corp', title: 'Engineer', userId },
      ],
      applications: [],
      resumes: [],
      workHistories: [],
      projects: [],
      skills: [],
      education: [],
      training: [],
    };

    mockPrisma.user.findUnique.mockResolvedValue(mockUserData);
  });

  it('should export clean data for an authenticated user', async () => {
    const req = { user: { id: userId } };
    const res = {
      set: jest.fn(),
    };

    const result = await controller.exportMyData(req, res as any);

    // Verify it returns a StreamableFile
    expect(result).toBeInstanceOf(StreamableFile);

    // Verify res.set was called with correct headers
    expect(res.set).toHaveBeenCalledWith(
      expect.objectContaining({
        'Content-Type': 'application/json',
        'Content-Disposition': expect.stringContaining('resume-hub-data-'),
      }),
    );

    // Get the actual data from the service to verify content
    const exportedData = await dataExportService.exportUserData(userId);

    // Verify structure
    expect(exportedData).toHaveProperty('profile');
    expect(exportedData).toHaveProperty('bullets');
    expect(exportedData).toHaveProperty('jobs');
    
    expect(exportedData.profile.fullName).toBe('Export Tester');
    expect(exportedData.profile.city).toBe('New York');
    expect(exportedData.profile.state).toBe('NY');
    expect(exportedData.bullets).toHaveLength(2);
    expect(exportedData.jobs).toHaveLength(1);

    // Verify metadata stripping (NO id or userId)
    // Deep check for id/userId
    const checkNoMetadata = (obj: any) => {
      if (Array.isArray(obj)) {
        obj.forEach(checkNoMetadata);
      } else if (obj !== null && typeof obj === 'object') {
        expect(obj).not.toHaveProperty('id');
        expect(obj).not.toHaveProperty('userId');
        expect(obj).not.toHaveProperty('createdAt');
        expect(obj).not.toHaveProperty('updatedAt');
        Object.values(obj).forEach(checkNoMetadata);
      }
    };

    checkNoMetadata(exportedData);
  });
});
