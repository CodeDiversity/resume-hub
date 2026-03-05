import { Test, TestingModule } from '@nestjs/testing';
import { DataExportService } from './data-export.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('DataExportService', () => {
  let service: DataExportService;
  let prisma: PrismaService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataExportService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<DataExportService>(DataExportService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('exportUserData', () => {
    it('should throw NotFoundException if user is not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.exportUserData('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should aggregate and strip metadata from user data', async () => {
      const mockUserData = {
        id: 'user-1',
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'hashedpassword',
        createdAt: new Date(),
        updatedAt: new Date(),
        bullets: [
          {
            id: 'bullet-1',
            text: 'Bullet 1',
            userId: 'user-1',
            tags: [{ id: 'tag-1', name: 'Tag 1', bulletId: 'bullet-1' }],
          },
        ],
        jobs: [],
        applications: [],
        resumes: [],
        workHistories: [],
        projects: [],
        skills: [],
        education: [],
        training: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUserData);

      const result = await service.exportUserData('user-1');

      // Verify structure
      expect(result).toHaveProperty('profile');
      expect(result.profile.email).toBe('test@example.com');
      expect(result.profile.fullName).toBe('Test User');
      expect(result).toHaveProperty('bullets');
      expect(result.bullets).toHaveLength(1);
      
      // Verify metadata is stripped
      expect(result.profile).not.toHaveProperty('id');
      expect(result.profile).not.toHaveProperty('password');
      expect(result.bullets[0]).not.toHaveProperty('id');
      expect(result.bullets[0]).not.toHaveProperty('userId');
      expect(result.bullets[0].tags[0]).not.toHaveProperty('id');
      expect(result.bullets[0].tags[0]).not.toHaveProperty('bulletId');
      
      // Check that it's a deep copy (dates should be preserved but as new objects or strings depending on JSON conversion, 
      // but here we are checking the object before JSON.stringify)
      // stripMetadata returns a copy.
    });
  });
});
