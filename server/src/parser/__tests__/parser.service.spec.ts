import { Test, TestingModule } from '@nestjs/testing';
import { ParserService } from '../parser.service';
import { BulletsService } from '../../bullets/bullets.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ParserEngineService } from '../parser-engine.service';
import { KeywordMatch, UserProfile, Proficiency } from '../types';
import {
  findPhraseEntry,
  findSynonymEntry,
  getImpliedSkillsForTerm,
  getParserNlpResources,
  getSynonymsForTerm,
  parserNlp,
} from '../nlp-resources';

describe('ParserService', () => {
  let service: ParserService;
  let mockBulletsService: {
    findAll: jest.Mock;
  };
  let mockPrismaJob: {
    findFirst: jest.Mock;
  };

  const mockBullet = {
    id: 'bullet-1',
    text: 'Built React application with TypeScript',
    strength: 4,
    userId: 'user-123',
    tags: [{ id: 'tag-1', name: 'React' }],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJob = {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
    location: 'San Francisco',
    remoteStatus: 'REMOTE' as const,
    jobDescription: `We are looking for a React developer to build modern web applications.

• Managed a team of 5 developers
• Built React application with TypeScript
• Improved performance by 50%
• Designed scalable architecture`,
    jobUrl: 'https://example.com/job',
    dateFound: new Date(),
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    mockBulletsService = {
      findAll: jest.fn(),
    };

    mockPrismaJob = {
      findFirst: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParserService,
        ParserEngineService,
        {
          provide: BulletsService,
          useValue: mockBulletsService,
        },
        {
          provide: PrismaService,
          useValue: {
            job: mockPrismaJob,
          },
        },
      ],
    }).compile();

    service = module.get<ParserService>(ParserService);
    jest.clearAllMocks();
  });

  describe('extractKeywords', () => {
    it('should extract keywords from taxonomy case-insensitively', () => {
      const text = 'Built React application with TypeScript and Node.js';
      const matches = service.extractKeywords(text);

      const texts = matches.map(m => m.text);
      expect(texts).toContain('React');
      expect(texts).toContain('TypeScript');
      expect(texts).toContain('Node.js');
      
      const canonicals = matches.map(m => m.canonicalId);
      expect(canonicals).toContain('React');
      expect(canonicals).toContain('TypeScript');
      expect(canonicals).toContain('Node.js');
    });

    it('should use longest-match-first strategy', () => {
      const text = 'Experience with React Native and React';
      const matches = service.extractKeywords(text);

      const texts = matches.map(m => m.text);
      expect(texts).toContain('React Native');
      expect(texts).toContain('React');
      
      // Ensure "React Native" is matched as one token, and "React" doesn't double-match inside it
      expect(matches.find(m => m.text === 'React Native')).toBeDefined();
      expect(matches.filter(m => m.text === 'React').length).toBe(1);
    });

    it('should map aliases to canonical IDs', () => {
      const text = 'Strong JS and Typescript skills';
      const matches = service.extractKeywords(text);

      const jsMatch = matches.find(m => m.text === 'JS');
      expect(jsMatch).toBeDefined();
      expect(jsMatch?.canonicalId).toBe('JavaScript');

      const tsMatch = matches.find(m => m.text === 'Typescript');
      expect(tsMatch).toBeDefined();
      expect(tsMatch?.canonicalId).toBe('TypeScript');
    });

    it('should handle special characters', () => {
      const text = 'Skills: C++, .NET, and Node.js';
      const matches = service.extractKeywords(text);

      expect(matches.find(m => m.text === 'C++')).toBeDefined();
      expect(matches.find(m => m.text === '.NET')).toBeDefined();
      expect(matches.find(m => m.text === 'Node.js')).toBeDefined();
    });

    it('should return empty array for empty text', () => {
      const matches = service.extractKeywords('');
      expect(matches).toEqual([]);
    });

    it('should return KeywordMatch objects with correct offsets', () => {
      const text = 'React and Node.js';
      const matches = service.extractKeywords(text);

      const reactMatch = matches.find(m => m.text === 'React');
      expect(reactMatch).toEqual(expect.objectContaining({
        text: 'React',
        startIndex: 0,
        length: 5,
        category: 'TECHNICAL',
        canonicalId: 'React'
      }));

      const nodeMatch = matches.find(m => m.text === 'Node.js');
      expect(nodeMatch).toEqual(expect.objectContaining({
        text: 'Node.js',
        startIndex: 10,
        length: 7,
        category: 'TECHNICAL',
        canonicalId: 'Node.js'
      }));
    });
  });

  describe('nlp resources', () => {
    it('should expose curated synonym, phrase, and implied-skill resources', () => {
      const resources = getParserNlpResources();

      expect(resources.synonyms.length).toBeGreaterThan(0);
      expect(resources.phraseLexicon.length).toBeGreaterThan(0);
      expect(resources.impliedSkills.length).toBeGreaterThan(0);
    });

    it('should resolve explainable synonym lookups', () => {
      expect(findSynonymEntry('js')).toEqual(
        expect.objectContaining({
          canonical: 'JavaScript',
          reason: expect.any(String),
        }),
      );

      expect(getSynonymsForTerm('AWS')).toEqual(
        expect.arrayContaining(['Amazon Web Services', 'aws']),
      );
    });

    it('should resolve phrase lexicon and implied-skill lookups', () => {
      expect(findPhraseEntry('front-end development')).toEqual(
        expect.objectContaining({
          canonical: 'frontend development',
          reason: expect.any(String),
        }),
      );

      expect(getImpliedSkillsForTerm('React')).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            implied: 'JavaScript',
            reason: expect.any(String),
          }),
        ]),
      );
    });

    it('should initialize the wink-nlp foundation for later parser work', () => {
      const doc = parserNlp.readDoc('React engineers build frontend development systems.');
      expect(doc.tokens().out()).toEqual(
        expect.arrayContaining(['React', 'engineers', 'build', 'frontend', 'development', 'systems', '.']),
      );
    });
  });

  describe('extractResponsibilities', () => {
    it('should extract responsibilities from job description', () => {
      const text = `We are looking for a developer.

• Managed a team of 5 developers
• Built React application
• Improved performance by 50%`;

      const responsibilities = service.extractResponsibilities(text);

      expect(responsibilities).toContain('Managed a team of 5 developers');
      expect(responsibilities).toContain('Built React application');
    });

    it('should return empty array for empty text', () => {
      const responsibilities = service.extractResponsibilities('');
      expect(responsibilities).toEqual([]);
    });

    it('should filter out headers (lines ending with colon)', () => {
      const text = `Requirements:
• Managed a team
• Built React app`;

      const responsibilities = service.extractResponsibilities(text);

      expect(responsibilities).not.toContain('Requirements:');
    });
  });

  describe('extractBulletKeywords', () => {
    it('should extract keywords from user bullets', async () => {
      mockBulletsService.findAll.mockResolvedValue([mockBullet]);

      const keywords = await service.extractBulletKeywords('user-123');

      expect(mockBulletsService.findAll).toHaveBeenCalledWith('user-123');
      expect(keywords).toContain('React');
      expect(keywords).toContain('TypeScript');
    });

    it('should return empty array if user has no bullets', async () => {
      mockBulletsService.findAll.mockResolvedValue([]);

      const keywords = await service.extractBulletKeywords('user-123');

      expect(keywords).toEqual([]);
    });

    it('should deduplicate keywords from multiple bullets', async () => {
      const bullets = [
        { ...mockBullet, text: 'Built React app' },
        { ...mockBullet, id: 'bullet-2', text: 'Used React and TypeScript' },
      ];
      mockBulletsService.findAll.mockResolvedValue(bullets);

      const keywords = await service.extractBulletKeywords('user-123');

      // Should have unique keywords only - expect 5 unique: built, react, app, used, typescript
      const uniqueKeywords = [...new Set(keywords)];
      expect(uniqueKeywords.length).toBe(keywords.length);
    });
  });

  describe('mapProfileToKeywords', () => {
    const mockProfile: UserProfile = {
      workHistories: [
        { title: 'Senior Dev', company: 'Big Corp', description: 'Used React and Node.js' }
      ],
      projects: [
        { name: 'Side Project', description: 'Built with TypeScript', highlights: [] }
      ],
      skills: [
        { name: 'React', proficiency: Proficiency.EXPERT },
        { name: 'Python', proficiency: Proficiency.BEGINNER }
      ],
      education: [],
      training: []
    };

    it('should implement max pooling for scores', () => {
      const keywords = service.mapProfileToKeywords(mockProfile);
      
      // React is in WorkHistory (1.0) and Skills (0.5 * 1.0 = 0.5)
      // Max score should be 1.0
      expect(keywords.get('React')?.maxScore).toBe(1.0);
      expect(keywords.get('React')?.provenance).toHaveLength(2);
    });

    it('should apply proficiency factors for skills', () => {
      const keywords = service.mapProfileToKeywords(mockProfile);
      
      // Python is Skill only (0.5 * 0.4 = 0.2)
      expect(keywords.get('Python')?.maxScore).toBeCloseTo(0.2);
    });

    it('should include provenance for all sources', () => {
      const keywords = service.mapProfileToKeywords(mockProfile);
      
      const tsMatch = keywords.get('TypeScript');
      expect(tsMatch?.provenance[0]).toEqual({
        source: 'Project',
        detail: 'Side Project'
      });
    });
  });

  describe('analyzeJobDescription (New)', () => {
    const mockProfile: UserProfile = {
      workHistories: [
        { title: 'Dev', company: 'A', description: 'React expert' }
      ],
      projects: [],
      skills: [
        { name: 'React', proficiency: Proficiency.EXPERT },
        { name: 'TypeScript', proficiency: Proficiency.ADVANCED }
      ],
      education: [],
      training: []
    };

    it('should calculate weighted score correctly', () => {
      const jd = 'Looking for React, TypeScript, and Python';
      // React: work history evidence (1.0) beats skill evidence (0.5*1.0) → 1.0
      // TypeScript: skill-only evidence (0.5*0.8) = 0.4 → counts as matched
      // Python: 0.0 → missing
      // Score: (1.0 + 0.4 + 0.0) / 3 * 100 = 46.66... → 47

      const result = service.analyzeJobDescription(jd, mockProfile);

      expect(result.score).toBe(47);
      expect(result.matched).toHaveLength(2);
      expect(result.matched.map(m => m.canonicalId)).toContain('React');
      expect(result.matched.map(m => m.canonicalId)).toContain('TypeScript');
      const directMissing = result.missing.filter((item) => item.gapType !== 'implied_recommendation');
      expect(directMissing).toHaveLength(1);
      expect(directMissing.map(m => m.canonicalId)).toContain('Python');
    });

    it('should detect priority keywords (frequency > 1)', () => {
      const jd = 'React is great. We love React. Also need Node.js.';
      const result = service.analyzeJobDescription(jd, mockProfile);
      
      const reactMatch = result.matched.find(m => m.canonicalId === 'React');
      expect(reactMatch?.isPriority).toBe(true);
      
      const nodeMissing = result.missing.find(m => m.canonicalId === 'Node.js');
      expect(nodeMissing?.isPriority).toBe(false);
    });

    it('should generate a summary sentence', () => {
      const jd = 'React developer needed';
      const result = service.analyzeJobDescription(jd, mockProfile);
      
      expect(typeof result.summary).toBe('string');
      expect(result.summary.length).toBeGreaterThan(0);
    });
  });

  describe('analysis contract surface', () => {
    it('should return additive breakdown metadata alongside existing top-level fields', () => {
      const analysis = service.analyzeJobDescription(
        'Need React and GraphQL experience.',
        {
          workHistories: [{ title: 'Engineer', company: 'Acme', description: 'Built React applications.' }],
          projects: [],
          skills: [],
          education: [],
          training: [],
        },
      );

      expect(analysis).toEqual(
        expect.objectContaining({
          score: expect.any(Number),
          summary: expect.any(String),
          matched: expect.any(Array),
          missing: expect.any(Array),
          suggestions: expect.any(Array),
          breakdown: expect.any(Array),
        }),
      );

      expect(analysis.breakdown).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: 'matched', kind: 'matched' }),
          expect.objectContaining({ id: 'missing', kind: 'missing' }),
          expect.objectContaining({ id: 'advisory', kind: 'advisory' }),
        ]),
      );
    });

    it('should tag direct evidence with additive match and gap metadata', () => {
      const analysis = service.analyzeJobDescription(
        'Need React and GraphQL experience.',
        {
          workHistories: [{ title: 'Engineer', company: 'Acme', description: 'Built React applications.' }],
          projects: [],
          skills: [],
          education: [],
          training: [],
        },
      );

      expect(analysis.matched).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            canonicalId: 'React',
            matchType: 'exact',
            rationale: expect.any(String),
            sourceTerms: ['React'],
            scoreFactors: expect.arrayContaining([
              expect.objectContaining({
                kind: 'provenance',
                label: expect.any(String),
              }),
            ]),
          }),
        ]),
      );

      expect(analysis.missing).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            canonicalId: 'GraphQL',
            gapType: 'direct_missing',
            rationale: expect.any(String),
            sourceTerms: ['GraphQL'],
            scoreFactors: expect.arrayContaining([
              expect.objectContaining({
                kind: 'direct_missing',
              }),
            ]),
          }),
        ]),
      );

      const matchedGroup = analysis.breakdown.find((group) => group.id === 'matched');
      expect(matchedGroup?.items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            canonicalId: 'React',
            matchType: 'exact',
            evidence: expect.arrayContaining([
              expect.objectContaining({
                type: 'exact',
                canonicalId: 'React',
              }),
            ]),
          }),
        ]),
      );
    });
  });

  describe('deterministic scoring pipeline', () => {
    it('selects a single winning evidence path per canonical concept', () => {
      const analysis = service.analyzeJobDescription(
        'Need JavaScript, JS, and ECMAScript experience.',
        {
          workHistories: [{ title: 'Engineer', company: 'Acme', description: 'Built JavaScript services.' }],
          projects: [],
          skills: [],
          education: [],
          training: [],
        },
      );

      expect(analysis.matched.filter((item) => item.canonicalId === 'JavaScript')).toHaveLength(1);
      expect(analysis.score).toBe(100);
      expect(analysis.matched[0]?.matchType).toBe('exact');
      // exact match type no longer emits a separate factor (no discount applied); provenance factor is always present
      expect(analysis.matched[0]?.scoreFactors.filter((factor) => factor.kind === 'provenance').length).toBeGreaterThanOrEqual(1);
    });

    it('scores phrase partial lower than phrase exact', () => {
      const exact = service.analyzeJobDescription(
        'Looking for frontend development experience.',
        {
          workHistories: [
            {
              title: 'Frontend Engineer',
              company: 'Acme',
              description: 'Led frontend development for consumer experiences.',
            },
          ],
          projects: [],
          skills: [],
          education: [],
          training: [],
        },
      );

      const partial = service.analyzeJobDescription(
        'Looking for frontend development experience.',
        {
          workHistories: [
            {
              title: 'UI Engineer',
              company: 'Acme',
              description: 'Built frontend systems and mentored development practices.',
            },
          ],
          projects: [],
          skills: [],
          education: [],
          training: [],
        },
      );

      const exactMatch = exact.matched.find((item) => item.canonicalId === 'frontend development');
      const partialMatch = partial.matched.find((item) => item.canonicalId === 'frontend development');

      expect(exactMatch?.matchType).toBe('phrase_exact');
      expect(partialMatch?.matchType).toBe('phrase_partial');
      expect(exactMatch?.score ?? 0).toBeGreaterThan(partialMatch?.score ?? 0);
    });

    it('keeps implied recommendations advisory-only with zero score contribution', () => {
      const analysis = service.analyzeJobDescription(
        'Need React experience.',
        {
          workHistories: [],
          projects: [],
          skills: [],
          education: [],
          training: [],
        },
      );

      const implied = analysis.breakdown
        .find((group) => group.id === 'advisory')
        ?.items.find((item) => item.gapType === 'implied_recommendation');

      expect(implied).toBeDefined();
      expect(implied?.scoreContribution).toBe(0);
      expect(implied?.rationale).toContain('React');
      expect(analysis.score).toBe(0);
    });
  });
});
