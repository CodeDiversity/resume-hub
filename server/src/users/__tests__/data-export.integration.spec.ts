import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../users.controller';
import { DataExportService } from '../data-export.service';
import { UsersService } from '../users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StreamableFile } from '@nestjs/common';

describe('Data Export (Integration)', () => {
  let controller: UsersController;
  let dataExportService: DataExportService;
  let prisma: PrismaService;
  let userId: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        DataExportService,
        PrismaService,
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
    if (userId) {
      // Clean up seeded data
      // Due to cascade delete, deleting the user should clean up everything
      await prisma.user.deleteMany({ where: { id: userId } });
    }
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Seed a user with related data
    const user = await prisma.user.create({
      data: {
        email: `export-test-${Date.now()}@example.com`,
        fullName: 'Export Tester',
        password: 'password123',
        city: 'New York',
        state: 'NY',
        bullets: {
          create: [
            { text: 'Bullet 1' },
            { text: 'Bullet 2' },
          ],
        },
        jobs: {
          create: [
            { company: 'Test Corp', title: 'Engineer' },
          ],
        },
      },
    });
    userId = user.id;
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
