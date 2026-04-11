import { Test, TestingModule } from '@nestjs/testing';
import { SmartDefaultsService } from './smart-defaults.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SmartDefaultsService', () => {
  let service: SmartDefaultsService;
  let mockPrisma: {
    userResumeDefaults: {
      upsert: jest.Mock;
      findUnique: jest.Mock;
    };
    workHistory: {
      findMany: jest.Mock;
    };
    project: {
      findMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    mockPrisma = {
      userResumeDefaults: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
      },
      workHistory: {
        findMany: jest.fn(),
      },
      project: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SmartDefaultsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<SmartDefaultsService>(SmartDefaultsService);
    jest.clearAllMocks();
  });

  describe('saveLastUsedSelections (DEF-01)', () => {
    it('should create new record on first call (upsert create path)', async () => {
      const mockRecord = {
        id: 'urd-1',
        userId: 'user-123',
        skillIds: ['skill-1'],
        projectIds: ['proj-1'],
        bulletIds: ['bullet-1'],
        updatedAt: new Date(),
      };
      mockPrisma.userResumeDefaults.upsert.mockResolvedValue(mockRecord);

      const result = await service.saveLastUsedSelections('user-123', {
        skillIds: ['skill-1'],
        projectIds: ['proj-1'],
        bulletIds: ['bullet-1'],
      });

      expect(result).toEqual(mockRecord);
      expect(mockPrisma.userResumeDefaults.upsert).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        create: {
          userId: 'user-123',
          skillIds: ['skill-1'],
          projectIds: ['proj-1'],
          bulletIds: ['bullet-1'],
        },
        update: {
          skillIds: ['skill-1'],
          projectIds: ['proj-1'],
          bulletIds: ['bullet-1'],
        },
      });
    });

    it('should update existing record on subsequent calls (upsert update path)', async () => {
      const mockRecord = {
        id: 'urd-1',
        userId: 'user-123',
        skillIds: ['skill-2'],
        projectIds: ['proj-2'],
        bulletIds: ['bullet-2'],
        updatedAt: new Date(),
      };
      mockPrisma.userResumeDefaults.upsert.mockResolvedValue(mockRecord);

      const result = await service.saveLastUsedSelections('user-123', {
        skillIds: ['skill-2'],
        projectIds: ['proj-2'],
        bulletIds: ['bullet-2'],
      });

      expect(result).toEqual(mockRecord);
      // Upsert was called - update path used because record exists
      expect(mockPrisma.userResumeDefaults.upsert).toHaveBeenCalled();
    });

    it('should include userId in where clause for ownership', async () => {
      mockPrisma.userResumeDefaults.upsert.mockResolvedValue({});

      await service.saveLastUsedSelections('user-456', {
        skillIds: [],
        projectIds: [],
        bulletIds: [],
      });

      expect(mockPrisma.userResumeDefaults.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-456' },
        }),
      );
    });
  });

  describe('getLastUsedSelections (DEF-01)', () => {
    it('should return null when no record exists', async () => {
      mockPrisma.userResumeDefaults.findUnique.mockResolvedValue(null);

      const result = await service.getLastUsedSelections('user-123');

      expect(result).toBeNull();
      expect(mockPrisma.userResumeDefaults.findUnique).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
      });
    });

    it('should return selections when record exists', async () => {
      const mockRecord = {
        id: 'urd-1',
        userId: 'user-123',
        skillIds: ['skill-1', 'skill-2'],
        projectIds: ['proj-1'],
        bulletIds: ['bullet-1', 'bullet-2', 'bullet-3'],
        updatedAt: new Date(),
      };
      mockPrisma.userResumeDefaults.findUnique.mockResolvedValue(mockRecord);

      const result = await service.getLastUsedSelections('user-123');

      expect(result).toEqual(mockRecord);
    });

    it('should query by userId for ownership', async () => {
      mockPrisma.userResumeDefaults.findUnique.mockResolvedValue(null);

      await service.getLastUsedSelections('user-789');

      expect(mockPrisma.userResumeDefaults.findUnique).toHaveBeenCalledWith({
        where: { userId: 'user-789' },
      });
    });
  });

  describe('matchSkillsByKeywords (DEF-02)', () => {
    it('should return highlighted: [] when keywords null', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'JavaScript' }],
        null,
      );
      expect(result).toEqual({ highlighted: [] });
    });

    it('should return highlighted: [] when keywords undefined', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'JavaScript' }],
        undefined,
      );
      expect(result).toEqual({ highlighted: [] });
    });

    it('should return highlighted: [] when keywords empty array', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'JavaScript' }],
        [],
      );
      expect(result).toEqual({ highlighted: [] });
    });

    it('should return highlighted: [] when no skills match', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'JavaScript' }],
        [{ keyword: 'python', canonicalId: 'c1', score: 1 }],
      );
      expect(result).toEqual({ highlighted: [] });
    });

    it('should return matching skill IDs via substring match', () => {
      const skills = [
        { id: 's1', name: 'JavaScript' },
        { id: 's2', name: 'TypeScript' },
        { id: 's3', name: 'Python' },
      ];
      const result = service.matchSkillsByKeywords(skills, [
        { keyword: 'Java', canonicalId: 'c1', score: 1 },
      ]);
      // Java matches JavaScript (substring)
      expect(result.highlighted).toContain('s1');
      expect(result.highlighted).not.toContain('s3');
    });

    it('should be case-insensitive: skill "JavaScript" matches keyword "JAVA"', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'JavaScript' }],
        [{ keyword: 'JAVA', canonicalId: 'c1', score: 1 }],
      );
      expect(result).toEqual({ highlighted: ['s1'] });
    });

    it('should NOT match short keyword tokens (min 2-char filter)', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'Apple' }],
        [{ keyword: 'a', canonicalId: 'c1', score: 1 }],
      );
      expect(result).toEqual({ highlighted: [] });
    });

    it('should NOT return non-matching skills', () => {
      const result = service.matchSkillsByKeywords(
        [
          { id: 's1', name: 'JavaScript' },
          { id: 's2', name: 'Go' },
        ],
        [{ keyword: 'javascript', canonicalId: 'c1', score: 1 }],
      );
      expect(result.highlighted).toContain('s1');
      expect(result.highlighted).not.toContain('s2');
    });

    it('should handle normalizeJobKeywords edge cases', () => {
      // null entries in array should be skipped
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'Node.js' }],
        [null, { keyword: 'Node' }, { keyword: null }] as any,
      );
      expect(result.highlighted).toContain('s1');
    });

    it('should handle non-array keyword values gracefully', () => {
      const result = service.matchSkillsByKeywords(
        [{ id: 's1', name: 'React' }],
        'not an array' as any,
      );
      expect(result).toEqual({ highlighted: [] });
    });
  });

  describe('matchBulletsByKeywords (DEF-03)', () => {
    it('should return highlighted: [] when keywords null/undefined/empty', () => {
      expect(
        service.matchBulletsByKeywords([{ id: 'b1', text: 'test' }], null),
      ).toEqual({ highlighted: [] });
      expect(
        service.matchBulletsByKeywords([{ id: 'b1', text: 'test' }], undefined),
      ).toEqual({ highlighted: [] });
      expect(
        service.matchBulletsByKeywords([{ id: 'b1', text: 'test' }], []),
      ).toEqual({ highlighted: [] });
    });

    it('should return matching bullet IDs via substring match', () => {
      const bullets = [
        { id: 'b1', text: 'Developed React applications' },
        { id: 'b2', text: 'Built API with Node.js' },
      ];
      const result = service.matchBulletsByKeywords(bullets, [
        { keyword: 'React', canonicalId: 'c1', score: 1 },
      ]);
      expect(result.highlighted).toContain('b1');
      expect(result.highlighted).not.toContain('b2');
    });

    it('should be case-insensitive', () => {
      const result = service.matchBulletsByKeywords(
        [{ id: 'b1', text: 'Full Stack Developer' }],
        [{ keyword: 'FULL', canonicalId: 'c1', score: 1 }],
      );
      expect(result).toEqual({ highlighted: ['b1'] });
    });

    it('should NOT match short keyword tokens (min 2-char filter)', () => {
      const result = service.matchBulletsByKeywords(
        [{ id: 'b1', text: 'Led team meetings' }],
        [{ keyword: 't', canonicalId: 'c1', score: 1 }],
      );
      expect(result).toEqual({ highlighted: [] });
    });

    it('should handle malformed keyword entries', () => {
      const result = service.matchBulletsByKeywords(
        [{ id: 'b1', text: 'AWS cloud deployment' }],
        [{ keyword: 'aws' }, null, { notKeyword: 'test' }] as any,
      );
      expect(result.highlighted).toContain('b1');
    });
  });

  describe('getDefaultBulletIds (DEF-04)', () => {
    it('should return empty array when user has no work histories', async () => {
      mockPrisma.workHistory.findMany.mockResolvedValue([]);

      const result = await service.getDefaultBulletIds('user-123');

      expect(result).toEqual([]);
      expect(mockPrisma.workHistory.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        include: { bullets: { select: { id: true } } },
      });
    });

    it('should return empty array when work histories have no bullets', async () => {
      mockPrisma.workHistory.findMany.mockResolvedValue([
        { id: 'wh1', userId: 'user-123', bullets: [] },
      ]);

      const result = await service.getDefaultBulletIds('user-123');

      expect(result).toEqual([]);
    });

    it('should return all bullet IDs from all work histories', async () => {
      mockPrisma.workHistory.findMany.mockResolvedValue([
        { id: 'wh1', userId: 'user-123', bullets: [{ id: 'b1' }, { id: 'b2' }] },
        { id: 'wh2', userId: 'user-123', bullets: [{ id: 'b3' }] },
      ]);

      const result = await service.getDefaultBulletIds('user-123');

      expect(result).toEqual(['b1', 'b2', 'b3']);
    });

    it('should only return bullets belonging to userId (ownership)', async () => {
      mockPrisma.workHistory.findMany.mockResolvedValue([
        { id: 'wh1', userId: 'user-123', bullets: [{ id: 'b1' }] },
      ]);

      await service.getDefaultBulletIds('user-123');

      expect(mockPrisma.workHistory.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        include: { bullets: { select: { id: true } } },
      });
    });
  });

  describe('getDefaultProjectIds (DEF-05)', () => {
    it('should return empty array when user has no projects', async () => {
      mockPrisma.project.findMany.mockResolvedValue([]);

      const result = await service.getDefaultProjectIds('user-123');

      expect(result).toEqual([]);
      expect(mockPrisma.project.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-123' },
        select: { id: true },
      });
    });

    it('should return all project IDs', async () => {
      mockPrisma.project.findMany.mockResolvedValue([
        { id: 'p1' },
        { id: 'p2' },
        { id: 'p3' },
      ]);

      const result = await service.getDefaultProjectIds('user-123');

      expect(result).toEqual(['p1', 'p2', 'p3']);
    });

    it('should only return projects belonging to userId (ownership)', async () => {
      mockPrisma.project.findMany.mockResolvedValue([{ id: 'p1' }]);

      await service.getDefaultProjectIds('user-456');

      expect(mockPrisma.project.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-456' },
        select: { id: true },
      });
    });
  });
});
