import { Test, TestingModule } from '@nestjs/testing';
import { BulletsService } from '../bullets.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('BulletsService', () => {
  let service: BulletsService;
  let mockPrisma: {
    bullet: {
      create: jest.Mock;
      findMany: jest.Mock;
      findFirst: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    bulletTemplate: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
    };
    bulletTag: {
      deleteMany: jest.Mock;
    };
  };

  const mockBullet = {
    id: 'bullet-123',
    text: 'Test bullet',
    strength: 4,
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
    tags: [{ id: 'tag-1', name: 'React', bulletId: 'bullet-123' }],
  };

  beforeEach(async () => {
    mockPrisma = {
      bullet: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      bulletTemplate: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
      },
      bulletTag: {
        deleteMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BulletsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<BulletsService>(BulletsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a bullet with tags', async () => {
      mockPrisma.bullet.create.mockResolvedValue(mockBullet);

      const result = await service.create('user-123', {
        text: 'Test bullet',
        strength: 4,
        tags: ['React'],
      });

      expect(result).toEqual(mockBullet);
      expect(mockPrisma.bullet.create).toHaveBeenCalledWith({
        data: {
          text: 'Test bullet',
          strength: 4,
          userId: 'user-123',
          tags: {
            create: [{ name: 'React' }],
          },
        },
        include: { tags: true },
      });
    });

    it('should create a bullet without tags', async () => {
      const bulletNoTags = { ...mockBullet, tags: [] };
      mockPrisma.bullet.create.mockResolvedValue(bulletNoTags);

      const result = await service.create('user-123', {
        text: 'Test bullet',
        strength: 3,
      });

      expect(result).toEqual(bulletNoTags);
    });
  });

  describe('findAll', () => {
    it('should return all bullets for user', async () => {
      mockPrisma.bullet.findMany.mockResolvedValue([mockBullet]);

      const result = await service.findAll('user-123');

      expect(result).toEqual([mockBullet]);
      expect(mockPrisma.bullet.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        include: { tags: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should filter bullets by tag filters', async () => {
      mockPrisma.bullet.findMany.mockResolvedValue([mockBullet]);

      const result = await service.findAll('user-123', ['React']);

      expect(result).toEqual([mockBullet]);
      expect(mockPrisma.bullet.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user-123',
          tags: { some: { name: { in: ['React'] } } },
        },
        include: { tags: true },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a bullet if user owns it', async () => {
      mockPrisma.bullet.findFirst.mockResolvedValue(mockBullet);

      const result = await service.findOne('bullet-123', 'user-123');

      expect(result).toEqual(mockBullet);
      expect(mockPrisma.bullet.findFirst).toHaveBeenCalledWith({
        where: { id: 'bullet-123', userId: 'user-123' },
        include: { tags: true },
      });
    });

    it('should return null if bullet not found or not owned', async () => {
      mockPrisma.bullet.findFirst.mockResolvedValue(null);

      const result = await service.findOne('bullet-456', 'user-123');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a bullet if user owns it', async () => {
      const updatedBullet = { ...mockBullet, text: 'Updated bullet' };
      mockPrisma.bullet.findFirst.mockResolvedValue(mockBullet);
      mockPrisma.bullet.update.mockResolvedValue(updatedBullet);

      const result = await service.update('bullet-123', 'user-123', {
        text: 'Updated bullet',
      });

      expect(result).toEqual(updatedBullet);
    });

    it('should return null if bullet not found or not owned', async () => {
      mockPrisma.bullet.findFirst.mockResolvedValue(null);

      const result = await service.update('bullet-456', 'user-123', {
        text: 'Updated bullet',
      });

      expect(result).toBeNull();
    });

    it('should update tags when provided', async () => {
      const updatedBullet = { ...mockBullet, tags: [{ id: 'tag-2', name: 'Node', bulletId: 'bullet-123' }] };
      mockPrisma.bullet.findFirst.mockResolvedValue(mockBullet);
      mockPrisma.bulletTag.deleteMany.mockResolvedValue({ count: 1 });
      mockPrisma.bullet.update.mockResolvedValue(updatedBullet);

      const result = await service.update('bullet-123', 'user-123', {
        text: 'Updated bullet',
        tags: ['Node'],
      });

      expect(result).toEqual(updatedBullet);
      expect(mockPrisma.bulletTag.deleteMany).toHaveBeenCalledWith({
        where: { bulletId: 'bullet-123' },
      });
    });

    it('should preserve originalText on first AI optimization', async () => {
      const existingBullet = { ...mockBullet, originalText: null, isAiOptimized: false };
      const updatedBullet = {
        ...existingBullet,
        text: 'AI Improved Bullet',
        originalText: 'Test bullet',
        isAiOptimized: true,
      };

      mockPrisma.bullet.findFirst.mockResolvedValue(existingBullet);
      mockPrisma.bullet.update.mockResolvedValue(updatedBullet);

      const result = await service.update('bullet-123', 'user-123', {
        text: 'AI Improved Bullet',
        isAiOptimized: true,
      } as any);

      expect(result.originalText).toBe('Test bullet');
      expect(result.isAiOptimized).toBe(true);
      expect(mockPrisma.bullet.update).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          text: 'AI Improved Bullet',
          originalText: 'Test bullet',
          isAiOptimized: true,
        }),
      }));
    });

    it('should NOT overwrite existing originalText on subsequent AI optimizations', async () => {
      const existingBullet = {
        ...mockBullet,
        text: 'AI Improved Bullet V1',
        originalText: 'Original Human Bullet',
        isAiOptimized: true,
      };
      const updatedBullet = {
        ...existingBullet,
        text: 'AI Improved Bullet V2',
        originalText: 'Original Human Bullet',
        isAiOptimized: true,
      };

      mockPrisma.bullet.findFirst.mockResolvedValue(existingBullet);
      mockPrisma.bullet.update.mockResolvedValue(updatedBullet);

      const result = await service.update('bullet-123', 'user-123', {
        text: 'AI Improved Bullet V2',
        isAiOptimized: true,
      } as any);

      expect(result.originalText).toBe('Original Human Bullet');
      expect(mockPrisma.bullet.update).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          text: 'AI Improved Bullet V2',
          originalText: 'Original Human Bullet',
          isAiOptimized: true,
        }),
      }));
    });

    it('should throw ConflictException if lastUpdatedAt is provided and does not match database', async () => {
      const dbDate = new Date('2026-03-13T10:00:00.000Z');
      const existingBullet = { ...mockBullet, updatedAt: dbDate };
      mockPrisma.bullet.findFirst.mockResolvedValue(existingBullet);

      await expect(service.update('bullet-123', 'user-123', {
        text: 'New Text',
        lastUpdatedAt: '2026-03-13T09:00:00.000Z', // Older than DB
      })).rejects.toThrow(ConflictException);
    });

    it('should allow update if lastUpdatedAt matches database', async () => {
      const dbDate = new Date('2026-03-13T10:00:00.000Z');
      const existingBullet = { ...mockBullet, updatedAt: dbDate };
      const updatedBullet = { ...existingBullet, text: 'New Text' };
      
      mockPrisma.bullet.findFirst.mockResolvedValue(existingBullet);
      mockPrisma.bullet.update.mockResolvedValue(updatedBullet);

      const result = await service.update('bullet-123', 'user-123', {
        text: 'New Text',
        lastUpdatedAt: dbDate.toISOString(),
      });

      expect(result.text).toBe('New Text');
      expect(mockPrisma.bullet.update).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete a bullet if user owns it', async () => {
      mockPrisma.bullet.findFirst.mockResolvedValue(mockBullet);
      mockPrisma.bullet.delete.mockResolvedValue(mockBullet);

      const result = await service.remove('bullet-123', 'user-123');

      expect(result).toEqual(mockBullet);
      expect(mockPrisma.bullet.delete).toHaveBeenCalledWith({
        where: { id: 'bullet-123' },
      });
    });

    it('should return null if bullet not found or not owned', async () => {
      mockPrisma.bullet.findFirst.mockResolvedValue(null);

      const result = await service.remove('bullet-456', 'user-123');

      expect(result).toBeNull();
      expect(mockPrisma.bullet.delete).not.toHaveBeenCalled();
    });
  });

  describe('getTemplates', () => {
    it('should return all templates', async () => {
      const templates = [{ id: 'tpl-1', name: 'Achievement' }];
      mockPrisma.bulletTemplate.findMany.mockResolvedValue(templates);

      const result = await service.getTemplates();

      expect(result).toEqual(templates);
    });
  });

  describe('createFromTemplate', () => {
    it('should throw NotFoundException if template not found', async () => {
      mockPrisma.bulletTemplate.findUnique.mockResolvedValue(null);

      await expect(
        service.createFromTemplate('user-123', {
          templateId: 'invalid-template',
          action: 'Built',
          result: '20% increase',
          tags: ['React'],
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should create bullet from template', async () => {
      const template = {
        id: 'tpl-1',
        name: 'Achievement',
        actionPrompt: '[verb] something',
        resultPrompt: 'resulting in [result]',
        metricsPrompt: 'by [metrics]',
      };
      mockPrisma.bulletTemplate.findUnique.mockResolvedValue(template);
      mockPrisma.bullet.create.mockResolvedValue(mockBullet);

      const result = await service.createFromTemplate('user-123', {
        templateId: 'tpl-1',
        action: 'Built',
        result: '20% increase',
        metrics: '15% boost',
        tags: ['React'],
      });

      expect(result).toEqual(mockBullet);
    });
  });
});
