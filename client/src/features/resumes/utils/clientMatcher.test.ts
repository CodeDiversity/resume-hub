import { describe, expect, it } from 'vitest';
import { analyzeJobMatch } from '@/features/resumes/utils/clientMatcher';
import { Proficiency } from '@/services/skills';

describe('clientMatcher', () => {
  const mockJob = {
    id: 'job-1',
    company: 'Tech Corp',
    title: 'Senior Developer',
    keywords: [
      { canonicalId: 'React', category: 'TECHNICAL', text: 'React', startIndex: 0, length: 5 },
      { canonicalId: 'TypeScript', category: 'TECHNICAL', text: 'TypeScript', startIndex: 10, length: 10 },
      { canonicalId: 'React', category: 'TECHNICAL', text: 'React', startIndex: 30, length: 5 }, // Priority
    ],
    userId: 'u1',
    createdAt: '',
    updatedAt: '',
  };

  it('calculates 50% score when all keywords match via skills with max proficiency', () => {
    const selectedSkills = [
      { id: 's1', name: 'React', category: 'TECHNICAL' as any, proficiency: Proficiency.EXPERT, userId: 'u1', createdAt: '', updatedAt: '' },
      { id: 's2', name: 'TypeScript', category: 'TECHNICAL' as any, proficiency: Proficiency.EXPERT, userId: 'u1', createdAt: '', updatedAt: '' },
    ];

    const result = analyzeJobMatch(mockJob as any, [], selectedSkills, [], []);

    expect(result.score).toBe(50); // (0.5 + 0.5) / 2 = 0.5 -> 50
    expect(result.matched.length).toBe(2);
    expect(result.missing.length).toBe(0);
    expect(result.matched.find(m => m.canonicalId === 'React')?.isPriority).toBe(true);
  });

  it('calculates lower score when proficiency is lower', () => {
    const selectedSkills = [
      { id: 's1', name: 'React', category: 'TECHNICAL' as any, proficiency: Proficiency.BEGINNER, userId: 'u1', createdAt: '', updatedAt: '' },
      { id: 's2', name: 'TypeScript', category: 'TECHNICAL' as any, proficiency: Proficiency.BEGINNER, userId: 'u1', createdAt: '', updatedAt: '' },
    ];

    const result = analyzeJobMatch(mockJob as any, [], selectedSkills, [], []);

    // React: Skill(0.5) * Beginner(0.4) = 0.2
    // TypeScript: Skill(0.5) * Beginner(0.4) = 0.2
    // Avg: 0.2 -> 20
    expect(result.score).toBe(20);
  });

  it('identifies missing keywords', () => {
    const selectedSkills = [
      { id: 's1', name: 'React', category: 'TECHNICAL' as any, proficiency: Proficiency.EXPERT, userId: 'u1', createdAt: '', updatedAt: '' },
    ];

    const result = analyzeJobMatch(mockJob as any, [], selectedSkills, [], []);

    expect(result.matched.length).toBe(1);
    expect(result.missing.length).toBe(1);
    expect(result.missing[0].canonicalId).toBe('TypeScript');
    expect(result.score).toBe(25); // (0.5 + 0) / 2 = 0.25 -> 25
  });

  it('extracts keywords from bullets and projects', () => {
    const selectedBullets = [
      { id: 'b1', text: 'Built applications using TypeScript and Node.js', strength: 1, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
    ];
    const selectedProjects = [
      { id: 'p1', name: 'P1', description: 'Used React to build a dashboard', highlights: [], userId: 'u1', startDate: '', endDate: null, createdAt: '', updatedAt: '' },
    ];

    const result = analyzeJobMatch(mockJob as any, selectedBullets, [], selectedProjects, []);

    expect(result.score).toBe(90); // React (Project: 0.8), TypeScript (Bullet: 1.0). Avg: 0.9
    expect(result.matched.length).toBe(2);
  });
});
