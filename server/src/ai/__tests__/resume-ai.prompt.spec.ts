import {
  buildSystemPrompt,
  buildUserPrompt,
  buildOllamaPrompt,
} from '../resume-ai.prompt';
import { BulletRewriteRequest } from '@shared/ai-resume-assistant.schema';

describe('resume-ai.prompt', () => {
  describe('buildSystemPrompt', () => {
    it('includes anti-fabrication rules', () => {
      const prompt = buildSystemPrompt();

      expect(prompt).toContain('NEVER invent metrics');
      expect(prompt).toContain('NEVER fabricate');
      expect(prompt).toContain('NEVER create achievements');
    });

    it('includes JSON output instructions', () => {
      const prompt = buildSystemPrompt();

      expect(prompt).toContain('Respond ONLY with valid JSON');
      expect(prompt).toContain('Do not include any explanatory text');
    });

    it('includes ATS guidelines', () => {
      const prompt = buildSystemPrompt();

      expect(prompt).toContain('ATS-friendly language');
      expect(prompt).toContain('Avoid buzzwords');
    });

    it('is deterministic - same output every time', () => {
      const prompt1 = buildSystemPrompt();
      const prompt2 = buildSystemPrompt();

      expect(prompt1).toBe(prompt2);
    });
  });

  describe('buildUserPrompt', () => {
    const baseRequest: BulletRewriteRequest = {
      bulletId: 'bullet-123',
      originalText: 'Led a team of 5 engineers',
    };

    it('includes original text', () => {
      const prompt = buildUserPrompt(baseRequest);

      expect(prompt).toContain(baseRequest.originalText);
    });

    it('includes job context when provided', () => {
      const requestWithJob: BulletRewriteRequest = {
        ...baseRequest,
        jobContext: 'Senior Software Engineer at Google',
      };

      const prompt = buildUserPrompt(requestWithJob);

      expect(prompt).toContain('Target job context');
      expect(prompt).toContain('Senior Software Engineer at Google');
    });

    it('includes draft context when provided', () => {
      const requestWithDraft: BulletRewriteRequest = {
        ...baseRequest,
        draftContext: 'Focus on leadership impact',
      };

      const prompt = buildUserPrompt(requestWithDraft);

      expect(prompt).toContain('Additional context');
      expect(prompt).toContain('Focus on leadership impact');
    });

    it('includes tone hints when provided', () => {
      const requestWithTone: BulletRewriteRequest = {
        ...baseRequest,
        toneHints: 'Professional and concise',
      };

      const prompt = buildUserPrompt(requestWithTone);

      expect(prompt).toContain('Tone preference');
      expect(prompt).toContain('Professional and concise');
    });

    it('does not include optional fields when not provided', () => {
      const prompt = buildUserPrompt(baseRequest);

      expect(prompt).not.toContain('Target job context');
      expect(prompt).not.toContain('Additional context');
      expect(prompt).not.toContain('Tone preference');
    });
  });

  describe('buildOllamaPrompt', () => {
    const request: BulletRewriteRequest = {
      bulletId: 'bullet-456',
      originalText: 'Improved system performance by 50%',
      jobContext: 'Backend Engineer',
    };

    it('builds valid Ollama payload structure', () => {
      const payload = buildOllamaPrompt(request, 'llama3');

      expect(payload).toHaveProperty('model', 'llama3');
      expect(payload).toHaveProperty('stream', false);
      expect(payload).toHaveProperty('format', 'json');
      expect(payload).toHaveProperty('messages');
      expect(payload.messages).toHaveLength(2);
    });

    it('includes system message from buildSystemPrompt', () => {
      const payload = buildOllamaPrompt(request, 'llama3');

      expect(payload.messages[0].role).toBe('system');
      expect(payload.messages[0].content).toContain('NEVER invent metrics');
    });

    it('includes user message from buildUserPrompt', () => {
      const payload = buildOllamaPrompt(request, 'llama3');

      expect(payload.messages[1].role).toBe('user');
      expect(payload.messages[1].content).toContain(request.originalText);
    });

    it('uses provided model name', () => {
      const payload = buildOllamaPrompt(request, 'mistral');

      expect(payload.model).toBe('mistral');
    });
  });
});
