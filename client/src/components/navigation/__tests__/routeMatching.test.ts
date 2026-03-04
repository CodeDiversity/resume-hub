import { describe, expect, it } from 'vitest';
import { navigationGroups } from '@/components/navigation/navigationModel';
import { resolveActiveNavigation } from '@/components/navigation/routeMatching';

describe('resolveActiveNavigation', () => {
  it('matches exact destination paths', () => {
    const result = resolveActiveNavigation('/dashboard', navigationGroups);

    expect(result).toMatchObject({
      activeItemId: 'dashboard',
      activeParentId: null,
      activeChildId: null,
    });
  });

  it('maps bullets detail and add routes to bullets active state', () => {
    expect(resolveActiveNavigation('/bullets/add', navigationGroups)?.activeItemId).toBe('bullets');
    expect(resolveActiveNavigation('/bullets/123', navigationGroups)?.activeItemId).toBe('bullets');
  });

  it('maps jobs detail and parse routes to jobs active state', () => {
    expect(resolveActiveNavigation('/jobs/123', navigationGroups)?.activeItemId).toBe('jobs');
    expect(resolveActiveNavigation('/jobs/123/parse', navigationGroups)?.activeItemId).toBe('jobs');
  });

  it('supports profile parent + child active metadata', () => {
    const result = resolveActiveNavigation('/skills', navigationGroups);

    expect(result).toMatchObject({
      activeItemId: 'profile',
      activeParentId: 'profile',
      activeChildId: 'skills',
    });
  });

  it('does not create false positives from raw prefix matching', () => {
    expect(resolveActiveNavigation('/jobs-archive', navigationGroups)).toBeNull();
    expect(resolveActiveNavigation('/bulletsx/123', navigationGroups)).toBeNull();
  });

  it('returns no active destination for routes outside primary IA', () => {
    expect(resolveActiveNavigation('/onboarding', navigationGroups)).toBeNull();
  });
});

