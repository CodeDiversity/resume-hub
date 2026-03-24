import { Injectable, Logger } from '@nestjs/common';
import { OllamaResumeWriterService } from '../ai/ollama-resume-writer.service';
import { ExtractKeywordsDto } from './dto/extract-keywords.dto';
import { GenerateDraftDto } from './dto/generate-draft.dto';
import { RegenerateBlockDto } from './dto/regenerate-block.dto';
import { buildKeywordsPrompt, buildDraftPrompt, buildSingleBlockPrompt } from './cover-letter-ai.prompt';

export interface KeywordsResponse {
  keywords: string[];
  suggestions: string[];
}

export type BlockName = 'salutation' | 'opening' | 'body' | 'closing' | 'signature';

export interface DraftResponse {
  content: {
    salutation: string;
    opening: string;
    body: string[];
    closing: string;
    signature: string;
  };
  confidence: 'high' | 'medium' | 'low';
  blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>;
  fabricatedFactsByBlock: Record<BlockName, string[]>;
}

@Injectable()
export class CoverLetterAiService {
  private readonly logger = new Logger(CoverLetterAiService.name);

  constructor(private readonly ollamaWriterService: OllamaResumeWriterService) {}

  async extractKeywords(userId: string, dto: ExtractKeywordsDto): Promise<KeywordsResponse> {
    this.logger.log(`Extracting keywords for user ${userId}`);

    // Truncate job description if too long to avoid timeout
    const truncatedDescription = dto.jobDescription.substring(0, 3000);
    const prompt = buildKeywordsPrompt({ jobDescription: truncatedDescription });

    try {
      // Use a longer timeout for cover letter operations (60s vs default 30s)
      const result = await this.ollamaWriterService.callOllamaWithTimeout(prompt, 60000);

      if (!result || typeof result !== 'object') {
        this.logger.error('Invalid response from Ollama');
        return { keywords: [], suggestions: [] };
      }

      const parsed = this.parseKeywordsResponse(result);
      return parsed;
    } catch (error) {
      this.logger.error(`Keywords extraction failed: ${error}`);
      // D-03: throw instead of returning empty arrays — client shows snackbar warning
      throw error;
    }
  }

  async generateDraft(userId: string, dto: GenerateDraftDto): Promise<DraftResponse> {
    this.logger.log(`Generating draft for user ${userId}`);

    // Truncate job description if too long
    const truncatedDescription = dto.jobDescription.substring(0, 3000);
    const prompt = buildDraftPrompt({
      templateBlocks: dto.templateBlocks,
      jobDescription: truncatedDescription,
      jobTitle: dto.jobTitle,
      company: dto.company,
      resumeBullets: dto.resumeBullets,
    });

    try {
      const result = await this.ollamaWriterService.callOllamaWithTimeout(prompt, 60000);

      if (!result || typeof result !== 'object') {
        this.logger.error('Invalid response from Ollama');
        return {
          content: dto.templateBlocks,
          confidence: 'low',
          blockConfidence: { salutation: 'low', opening: 'low', body: 'low', closing: 'low', signature: 'low' },
          fabricatedFactsByBlock: { salutation: [], opening: [], body: [], closing: [], signature: [] },
        };
      }

      const parsed = this.parseDraftResponse(result, dto.templateBlocks);
      return parsed;
    } catch (error) {
      this.logger.error(`Draft generation error: ${error}`);
      // D-01: throw instead of returning fallback — client shows explicit error
      throw error;
    }
  }

  async regenerateBlock(
    userId: string,
    dto: RegenerateBlockDto,
  ): Promise<{ content: string | string[]; confidence: 'high' | 'medium' | 'low'; fabricatedFacts: string[] }> {
    this.logger.log(`Regenerating block ${dto.blockName} for user ${userId}`);

    // Truncate job description
    const truncatedDescription = dto.jobDescription.substring(0, 3000);

    // Get the current block content from templateBlocks
    // body is string[] (multiple paragraphs), other blocks are string
    const rawBlockContent = dto.templateBlocks[dto.blockName];
    const isBody = dto.blockName === 'body';
    const templateBlock = isBody && Array.isArray(rawBlockContent)
      ? rawBlockContent.join('\n\n')
      : (typeof rawBlockContent === 'string' ? rawBlockContent : '');

    // Build prompt for single block - pass other blocks as context for tone consistency
    const prompt = buildSingleBlockPrompt({
      blockName: dto.blockName,
      templateBlock,
      jobDescription: truncatedDescription,
      jobTitle: dto.jobTitle,
      company: dto.company,
      resumeBullets: dto.resumeBullets,
      otherBlocksContext: dto.otherBlocksContext,
    });

    try {
      const result = await this.ollamaWriterService.callOllamaWithTimeout(prompt, 60000);
      if (!result || typeof result !== 'object') {
        this.logger.error('Invalid response from Ollama');
        return { content: isBody ? [templateBlock] : templateBlock, confidence: 'low', fabricatedFacts: [] };
      }

      const parsed = this.parseSingleBlockResponse(result, templateBlock);
      // For body block, split the returned string back into paragraphs
      if (isBody) {
        return { ...parsed, content: parsed.content.split('\n\n').filter(p => p.trim()) };
      }
      return parsed;
    } catch (error) {
      this.logger.error(`Block regeneration error: ${error}`);
      // D-02: throw instead of returning current content — client shows per-block error
      throw error;
    }
  }

  private parseSingleBlockResponse(
    data: unknown,
    fallback: string,
  ): { content: string; confidence: 'high' | 'medium' | 'low'; fabricatedFacts: string[] } {
    if (!data || typeof data !== 'object') {
      return { content: fallback, confidence: 'low', fabricatedFacts: [] };
    }

    const obj = data as Record<string, unknown>;

    // Handle Ollama response format: { model, message: { role, content } }
    let content: string | undefined;

    if (typeof obj.message === 'object' && obj.message !== null) {
      const message = obj.message as { content?: string };
      content = message.content;
    } else if (typeof obj.data === 'object' && obj.data !== null) {
      const data = obj.data as { message?: { content?: string } };
      if (typeof data.message === 'object' && data.message !== null) {
        content = data.message.content;
      }
    }

    if (!content) {
      this.logger.warn('No content in Ollama single block response, using fallback');
      return { content: fallback, confidence: 'low', fabricatedFacts: [] };
    }

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const blockContent = parsed.content || fallback;
        const blockConfidence = parsed.confidence || 'low';
        const fabricatedFacts = Array.isArray(parsed.fabricatedFacts)
          ? parsed.fabricatedFacts.filter((f): f is string => typeof f === 'string').slice(0, 10)
          : [];
        return {
          content: this.cleanText(blockContent),
          confidence: blockConfidence === 'high' || blockConfidence === 'medium' || blockConfidence === 'low'
            ? blockConfidence
            : 'low',
          fabricatedFacts,
        };
      }
    } catch {
      this.logger.warn('Failed to parse single block response');
    }

    return { content: fallback, confidence: 'low', fabricatedFacts: [] };
  }

  private parseKeywordsResponse(data: unknown): KeywordsResponse {
    if (!data || typeof data !== 'object') {
      return { keywords: [], suggestions: [] };
    }

    const obj = data as Record<string, unknown>;

    // Handle Ollama response format: { model, message: { role, content } }
    // Also handle test mock format: { success: true, data: { message: { content } } }
    let content: string | undefined;

    if (typeof obj.message === 'object' && obj.message !== null) {
      const message = obj.message as { content?: string };
      content = message.content;
    } else if (typeof obj.data === 'object' && obj.data !== null) {
      const data = obj.data as { message?: { content?: string } };
      if (typeof data.message === 'object' && data.message !== null) {
        content = data.message.content;
      }
    }

    if (!content) {
      return { keywords: [], suggestions: [] };
    }

    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          keywords: Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 10) : [],
          suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 5) : [],
        };
      }
    } catch {
      this.logger.warn('Failed to parse keywords response');
    }

    return { keywords: [], suggestions: [] };
  }

  private parseDraftResponse(
    data: unknown,
    fallback: { salutation: string; opening: string; body: string[]; closing: string; signature: string },
  ): DraftResponse {
    if (!data || typeof data !== 'object') {
      return {
        content: fallback,
        confidence: 'low',
        blockConfidence: { salutation: 'low', opening: 'low', body: 'low', closing: 'low', signature: 'low' },
        fabricatedFactsByBlock: { salutation: [], opening: [], body: [], closing: [], signature: [] },
      };
    }

    const obj = data as Record<string, unknown>;

    // Handle Ollama response format: { model, message: { role, content } }
    // Also handle test mock format: { success: true, data: { message: { content } } }
    let content: string | undefined;

    if (typeof obj.message === 'object' && obj.message !== null) {
      const message = obj.message as { content?: string };
      content = message.content;
    } else if (typeof obj.data === 'object' && obj.data !== null) {
      const data = obj.data as { message?: { content?: string } };
      if (typeof data.message === 'object' && data.message !== null) {
        content = data.message.content;
      }
    }

    if (!content) {
      this.logger.warn('No content in Ollama draft response, using fallback');
      return {
        content: fallback,
        confidence: 'low',
        blockConfidence: { salutation: 'low', opening: 'low', body: 'low', closing: 'low', signature: 'low' },
        fabricatedFactsByBlock: { salutation: [], opening: [], body: [], closing: [], signature: [] },
      };
    }

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const rawContent = {
          salutation: parsed.salutation || fallback.salutation,
          opening: parsed.opening || fallback.opening,
          body: Array.isArray(parsed.body) ? parsed.body : fallback.body,
          closing: parsed.closing || fallback.closing,
          signature: parsed.signature || fallback.signature,
        };
        const blockConfidence = this.extractBlockConfidence(parsed);
        const fabricatedFactsByBlock = this.extractFabricatedFacts(parsed);
        return {
          content: this.cleanContent(rawContent),
          confidence: this.estimateConfidenceFromBlocks(blockConfidence),
          blockConfidence,
          fabricatedFactsByBlock,
        };
      }
    } catch {
      this.logger.warn('Failed to parse draft response');
    }

    return {
      content: this.cleanContent(fallback),
      confidence: 'low',
      blockConfidence: { salutation: 'low', opening: 'low', body: 'low', closing: 'low', signature: 'low' },
      fabricatedFactsByBlock: { salutation: [], opening: [], body: [], closing: [], signature: [] },
    };
  }

  /**
   * Clean text by converting literal escape sequences to actual characters
   * and removing control characters that cause rendering issues.
   */
  private cleanText(text: string): string {
    return text
      // Handle literal \n (backslash followed by n) -> actual newline
      .replace(/\\n/g, '\n')
      // Handle literal \r -> actual carriage return (then normalize)
      .replace(/\\r/g, '\r')
      // Remove form feed and other control characters (except \n and \r which we handled)
      .replace(/[\f\x00-\x09\x0B\x0E-\x1F\x7F]/g, '')
      // Normalize Windows line endings
      .replace(/\r\n/g, '\n')
      // Normalize old Mac line endings
      .replace(/\r/g, '\n');
  }

  private cleanContent(content: { salutation: string; opening: string; body: string[]; closing: string; signature: string }): { salutation: string; opening: string; body: string[]; closing: string; signature: string } {
    return {
      salutation: this.cleanText(content.salutation),
      opening: this.cleanText(content.opening),
      body: content.body.map((b) => this.cleanText(b)),
      closing: this.cleanText(content.closing),
      signature: this.cleanText(content.signature),
    };
  }

  private extractBlockConfidence(parsed: unknown): Record<BlockName, 'high' | 'medium' | 'low'> {
    if (!parsed || typeof parsed !== 'object') {
      return { salutation: 'low', opening: 'low', body: 'low', closing: 'low', signature: 'low' };
    }

    const obj = parsed as Record<string, unknown>;
    const blockNames: BlockName[] = ['salutation', 'opening', 'body', 'closing', 'signature'];
    const result: Record<BlockName, 'high' | 'medium' | 'low'> = {
      salutation: 'low',
      opening: 'low',
      body: 'low',
      closing: 'low',
      signature: 'low',
    };

    for (const blockName of blockNames) {
      const confidenceKey = `${blockName}Confidence`;
      const confidenceValue = obj[confidenceKey];
      if (confidenceValue === 'high' || confidenceValue === 'medium' || confidenceValue === 'low') {
        result[blockName] = confidenceValue;
      } else {
        // Fallback: estimate based on content presence and quality
        result[blockName] = this.estimateSingleBlockConfidence(obj[blockName], blockName);
      }
    }

    return result;
  }

  private extractFabricatedFacts(parsed: unknown): Record<BlockName, string[]> {
    if (!parsed || typeof parsed !== 'object') {
      return { salutation: [], opening: [], body: [], closing: [], signature: [] };
    }

    const obj = parsed as Record<string, unknown>;
    const blockNames: BlockName[] = ['salutation', 'opening', 'body', 'closing', 'signature'];
    const result: Record<BlockName, string[]> = {
      salutation: [],
      opening: [],
      body: [],
      closing: [],
      signature: [],
    };

    for (const blockName of blockNames) {
      const fabricatedFactsKey = `${blockName}FabricatedFacts`;
      const fabricatedFacts = obj[fabricatedFactsKey];
      if (Array.isArray(fabricatedFacts)) {
        // Filter to only string entries and limit to 10 per block
        result[blockName] = fabricatedFacts
          .filter((f): f is string => typeof f === 'string')
          .slice(0, 10);
      }
    }

    return result;
  }

  private estimateSingleBlockConfidence(content: unknown, blockName: string): 'high' | 'medium' | 'low' {
    if (!content || (typeof content === 'string' && content.trim() === '')) {
      return 'low';
    }

    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const hasTemplatePlaceholders = /\[Your Name\]|\[Hiring Manager\]|<\/[^>]+>/.test(contentStr);
    const hasGenericPhrases = /I am excited to apply|I am writing to express|Sincerely,/.test(contentStr);

    if (hasTemplatePlaceholders || (blockName !== 'signature' && hasGenericPhrases && contentStr.length < 50)) {
      return 'low';
    }
    if (hasGenericPhrases && contentStr.length < 100) {
      return 'medium';
    }
    return 'high';
  }

  private estimateConfidenceFromBlocks(blockConfidence: Record<BlockName, 'high' | 'medium' | 'low'>): 'high' | 'medium' | 'low' {
    const values = Object.values(blockConfidence);
    const lowCount = values.filter((v) => v === 'low').length;
    const highCount = values.filter((v) => v === 'high').length;

    // If any block is low, overall is at most medium
    if (lowCount > 0) return 'medium';
    if (highCount === values.length) return 'high';
    return 'medium';
  }
}
