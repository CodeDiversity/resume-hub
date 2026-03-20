import { BulletRewriteRequest } from '@shared/ai-resume-assistant.schema';
export declare function buildSystemPrompt(): string;
export declare function buildUserPrompt(request: BulletRewriteRequest): string;
export interface OllamaPromptPayload {
    model: string;
    messages: Array<{
        role: 'system' | 'user';
        content: string;
    }>;
    stream: boolean;
    format: 'json';
}
export declare function buildOllamaPrompt(request: BulletRewriteRequest, model: string): OllamaPromptPayload;
