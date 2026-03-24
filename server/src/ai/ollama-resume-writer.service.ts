import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  BulletRewriteRequest,
  BulletRewriteResponse,
  NeedsMoreDetail,
  RewriteSuccess,
} from '@shared/ai-resume-assistant.schema';
import { buildOllamaPrompt } from './resume-ai.prompt';

/**
 * Configuration interface for Ollama service
 */
interface OllamaConfig {
  baseUrl: string;
  model: string;
  timeout: number;
}

/**
 * Error types for AI service failures
 */
export type AiServiceError =
  | { type: 'timeout'; message: string }
  | { type: 'network'; message: string }
  | { type: 'invalid_json'; message: string; rawResponse?: string }
  | { type: 'schema_mismatch'; message: string; parsedError?: unknown };

/**
 * Result type for rewrite operations
 */
export type RewriteResult =
  | { success: true; data: BulletRewriteResponse }
  | { success: false; error: AiServiceError };

@Injectable()
export class OllamaResumeWriterService implements OnModuleInit {
  private readonly logger = new Logger(OllamaResumeWriterService.name);
  private config: OllamaConfig;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.config = {
      baseUrl: this.configService.get<string>('OLLAMA_BASE_URL', 'http://localhost:11434'),
      model: this.configService.get<string>('OLLAMA_MODEL', 'llama3'),
      timeout: this.configService.get<number>('OLLAMA_TIMEOUT', 30000),
    };

    this.logger.log(`Ollama service initialized with model: ${this.config.model}`);
  }

  /**
   * Rewrite a resume bullet using Ollama
   */
  async rewriteBullet(request: BulletRewriteRequest): Promise<RewriteResult> {
    const prompt = buildOllamaPrompt(request, this.config.model);

    try {
      const response = await this.callOllama(prompt);
      const parsed = this.parseResponse(response, request.bulletId);
      return { success: true, data: parsed };
    } catch (error) {
      const serviceError = this.normalizeError(error);
      this.logger.error(`Bullet rewrite failed: ${serviceError.type}`, serviceError.message);
      return { success: false, error: serviceError };
    }
  }

  /**
   * Call Ollama API with custom timeout handling
   * @param prompt The prompt to send to Ollama
   * @param timeoutMs Custom timeout in milliseconds
   */
  async callOllamaWithTimeout(prompt: object, timeoutMs: number): Promise<unknown> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${this.config.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prompt),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      return this.parseOllamaStream(await response.text());
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timeout');
        }
        if (error.message.includes('ECONNREFUSED') || error.message.includes('fetch')) {
          this.logger.error(`Ollama connection failed - is Ollama running at ${this.config.baseUrl}?`);
          throw new Error(`Ollama connection failed - is Ollama running at ${this.config.baseUrl}?`);
        }
        throw error;
      }
      throw new Error('Unknown error during fetch');
    }
  }

  /**
   * Call Ollama API with default timeout handling
   */
  private async callOllama(prompt: ReturnType<typeof buildOllamaPrompt>): Promise<unknown> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(`${this.config.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prompt),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      return this.parseOllamaStream(await response.text());
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timeout');
        }
        throw error;
      }
      throw new Error('Unknown error during fetch');
    }
  }

  /**
   * Parse Ollama NDJSON streaming response — returns the final message object.
   * Ollama /api/chat returns NDJSON lines: {"message":{"content":"..."},"done":false}\n...
   * Content is accumulated across all chunks; only the final done:true line signals completion.
   */
  private parseOllamaStream(text: string): object {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    let accumulatedContent = '';

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        // Accumulate content from streaming chunks (done:false)
        if (typeof parsed.message?.content === 'string') {
          accumulatedContent += parsed.message.content;
        }
        if (parsed.done === true) {
          // Return a synthetic object with the accumulated content
          return { message: { content: accumulatedContent } };
        }
      } catch {
        // Skip malformed lines
      }
    }

    const preview = text.length > 200 ? text.slice(0, 200) + '...' : text;
    throw new Error(`Ollama stream did not end with done:true: "${preview}"`);
  }

  /**
   * Parse and validate Ollama response
   */
  private parseResponse(response: unknown, bulletId: string): BulletRewriteResponse {
    if (!response || typeof response !== 'object') {
      throw new Error('Invalid response structure');
    }

    const responseObj = response as { message?: { content?: string } };
    const content = responseObj.message?.content;

    if (!content) {
      throw new Error('Missing message content in response');
    }

    try {
      const parsed = JSON.parse(content);
      return this.validateResponse(parsed, bulletId);
    } catch {
      throw new Error(`Invalid JSON in response: ${content.substring(0, 200)}`);
    }
  }

  /**
   * Validate parsed response against schema
   */
  private validateResponse(parsed: unknown, bulletId: string): BulletRewriteResponse {
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Response is not an object');
    }

    const obj = parsed as Record<string, unknown>;
    const variant = obj.variant as string | undefined;

    if (variant === 'rewrite') {
      const rewrite: RewriteSuccess = {
        variant: 'rewrite',
        bulletId: (obj.bulletId as string) || bulletId,
        rewrittenText: (obj.rewrittenText as string) || '',
        improvements: Array.isArray(obj.improvements) ? obj.improvements as string[] : [],
        confidence: (obj.confidence as 'high' | 'medium' | 'low') || 'medium',
      };

      if (!rewrite.rewrittenText) {
        throw new Error('Missing rewrittenText in rewrite response');
      }

      return rewrite;
    }

    if (variant === 'needs_more_detail') {
      const needsMore: NeedsMoreDetail = {
        variant: 'needs_more_detail',
        bulletId: (obj.bulletId as string) || bulletId,
        message: (obj.message as string) || 'More detail needed to improve this bullet.',
        missingDetails: Array.isArray(obj.missingDetails)
          ? obj.missingDetails as string[]
          : [],
        confidence: 'low',
      };

      return needsMore;
    }

    throw new Error(`Unknown response variant: ${variant}`);
  }

  /**
   * Normalize errors into typed failures
   */
  private normalizeError(error: unknown): AiServiceError {
    if (error instanceof Error) {
      const message = error.message;

      if (message.includes('timeout') || message.includes('AbortError')) {
        return { type: 'timeout', message };
      }

      if (message.includes('fetch') || message.includes('network') || message.includes('ECONNREFUSED')) {
        return { type: 'network', message };
      }

      if (message.includes('Invalid JSON')) {
        return { type: 'invalid_json', message, rawResponse: message };
      }

      return { type: 'schema_mismatch', message };
    }

    return { type: 'network', message: 'Unknown error occurred' };
  }
}
