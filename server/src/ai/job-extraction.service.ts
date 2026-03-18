import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildJobExtractionPrompt } from './job-extraction.prompt';
import { OllamaPromptPayload } from './resume-ai.prompt';
import { ExtractedField, ConfidenceLevel } from '../parser/dto/extract-job.dto';

export interface ExtractedJobFields {
  title: ExtractedField;
  company: ExtractedField;
  location: ExtractedField;
  remoteStatus: ExtractedField;
}

interface OllamaConfig {
  baseUrl: string;
  model: string;
  timeout: number;
}

@Injectable()
export class JobExtractionService {
  private readonly logger = new Logger(JobExtractionService.name);
  private config: OllamaConfig;
  private aiEnabled: boolean;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.config = {
      baseUrl: this.configService.get<string>('OLLAMA_BASE_URL', 'http://localhost:11434'),
      model: this.configService.get<string>('OLLAMA_MODEL', 'llama3'),
      timeout: this.configService.get<number>('OLLAMA_TIMEOUT', 15000), // Shorter for user-facing
    };
    // Handle string 'true' from env or boolean
    const aiEnabledConfig = this.configService.get<string | boolean>('AI_ENABLED', false);
    this.aiEnabled = aiEnabledConfig === true || aiEnabledConfig === 'true';

    this.logger.log(`JobExtractionService initialized with AI_ENABLED: ${this.aiEnabled}, model: ${this.config.model}`);
  }

  /**
   * Extract structured job fields using AI.
   * Throws error on any failure (timeout, network, invalid JSON) for quiet fallback.
   * Does NOT retry - fail fast for quiet fallback pattern.
   */
  async extractFields(text: string): Promise<ExtractedJobFields> {
    if (!this.aiEnabled) {
      throw new Error('AI extraction is disabled (AI_ENABLED=false)');
    }

    const prompt = buildJobExtractionPrompt(text);

    try {
      const response = await this.callOllama(prompt);
      return this.parseResponse(response);
    } catch (error) {
      // Throw error for quiet fallback in parser service
      this.logger.warn(`AI extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Call Ollama API with timeout handling
   */
  private async callOllama(prompt: OllamaPromptPayload): Promise<unknown> {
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

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('AI extraction timeout');
        }
        throw error;
      }
      throw new Error('Unknown error during AI extraction');
    }
  }

  /**
   * Parse AI JSON response and map to ExtractedField objects
   */
  private parseResponse(response: unknown): ExtractedJobFields {
    if (!response || typeof response !== 'object') {
      throw new Error('Invalid response structure from AI');
    }

    const responseObj = response as { message?: { content?: string } };
    const content = responseObj.message?.content;

    if (!content) {
      throw new Error('Missing message content in AI response');
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error(`Invalid JSON in AI response: ${content.substring(0, 200)}`);
    }

    return this.mapToExtractedFields(parsed);
  }

  /**
   * Map parsed AI response to ExtractedJobFields
   */
  private mapToExtractedFields(parsed: Record<string, unknown>): ExtractedJobFields {
    const mapField = (field: unknown, fieldName: string): ExtractedField => {
      if (!field || typeof field !== 'object') {
        return { value: '', confidence: 'LOW' as ConfidenceLevel };
      }

      const obj = field as Record<string, unknown>;
      const value = typeof obj.value === 'string' ? obj.value : '';
      const confidenceRaw = typeof obj.confidence === 'string' ? obj.confidence.toUpperCase() : 'LOW';
      const confidence: ConfidenceLevel = ['HIGH', 'MEDIUM', 'LOW'].includes(confidenceRaw)
        ? confidenceRaw as ConfidenceLevel
        : 'LOW';

      return { value, confidence };
    };

    return {
      title: mapField(parsed.title, 'title'),
      company: mapField(parsed.company, 'company'),
      location: mapField(parsed.location, 'location'),
      remoteStatus: mapField(parsed.remoteStatus, 'remoteStatus'),
    };
  }
}
