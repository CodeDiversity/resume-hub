import { describe, it, expect } from 'vitest';
import { getTemplate, templateRegistry, templateDefinitions } from '@/features/resumes/utils/templateRegistry';

describe('templateRegistry', () => {
  it('should return classic template by default when no ID is provided', () => {
    const template = getTemplate();
    expect(template).toBe(templateRegistry.classic);
  });

  it('should return classic template when an invalid ID is provided', () => {
    const template = getTemplate('invalid-id');
    expect(template).toBe(templateRegistry.classic);
  });

  it('should return modern template when requested', () => {
    const template = getTemplate('modern');
    expect(template).toBe(templateRegistry.modern);
  });

  it('should return minimal template when requested', () => {
    const template = getTemplate('minimal');
    expect(template).toBe(templateRegistry.minimal);
  });

  it('should return classic template when requested', () => {
    const template = getTemplate('classic');
    expect(template).toBe(templateRegistry.classic);
  });
});

describe('templateDefinitions', () => {
  it('should have renderHtml on all template definitions', () => {
    templateDefinitions.forEach(def => {
      expect(def.renderHtml).toBeDefined();
      expect(typeof def.renderHtml).toBe('function');
    });
  });

  it('should have renderPdf on all template definitions', () => {
    templateDefinitions.forEach(def => {
      expect(def.renderPdf).toBeDefined();
      expect(typeof def.renderPdf).toBe('function');
    });
  });

  it('should have a valid id for each template definition', () => {
    const validIds = ['classic', 'modern', 'minimal', 'two-column', 'executive', 'bold'];
    templateDefinitions.forEach(def => {
      expect(validIds).toContain(def.id);
    });
  });

  it('should have a name for each template definition', () => {
    templateDefinitions.forEach(def => {
      expect(def.name).toBeDefined();
      expect(typeof def.name).toBe('string');
    });
  });
});
