import { Injectable, NotFoundException } from '@nestjs/common';
import { JobsService } from '../jobs/jobs.service';
import { OllamaResumeWriterService, RewriteResult, AiServiceError } from '../ai/ollama-resume-writer.service';
import {
  BulletRewriteRequest,
  BulletRewriteResponse,
} from '@shared/ai-resume-assistant.schema';

/**
 * Resume AI service handles orchestration for AI-powered bullet rewrites.
 * Supports draft-first flows without requiring persisted resume data.
 */
@Injectable()
export class ResumeAiService {
  constructor(
    private readonly ollamaWriterService: OllamaResumeWriterService,
    private readonly jobsService: JobsService,
  ) {}

  /**
   * Rewrite a bullet with optional job context enrichment.
   *
   * @param userId - The authenticated user's ID
   * @param request - The rewrite request with bullet details
   * @returns The validated rewrite response
   * @throws NotFoundException if jobId provided but job not found
   * @throws UnauthorizedException if jobId provided but job belongs to another user
   */
  async rewriteBullet(
    userId: string,
    request: BulletRewriteRequest,
  ): Promise<BulletRewriteResponse> {
    // If jobId provided, enrich with job context
    let jobContext = request.jobContext;

    if (request.jobId) {
      const job = await this.jobsService.findOne(request.jobId, userId);

      if (!job) {
        throw new NotFoundException(`Job with ID ${request.jobId} not found`);
      }

      // Use job description as context if not already provided
      if (!jobContext && job.jobDescription) {
        jobContext = job.jobDescription;
      }
    }

    // Build the request for the Ollama writer
    const writerRequest: BulletRewriteRequest = {
      ...request,
      jobContext,
    };

    // Delegate to the Ollama writer service
    const result: RewriteResult = await this.ollamaWriterService.rewriteBullet(writerRequest);

    if (result.success === false) {
      // Return a safe failure response matching the contract
      return {
        variant: 'needs_more_detail',
        bulletId: request.bulletId,
        message: this.getErrorMessage(result.error.type),
        missingDetails: [],
        confidence: 'low' as const,
      };
    }

    return result.data;
  }

  /**
   * Get user-friendly error messages for different error types
   */
  private getErrorMessage(errorType: string): string {
    switch (errorType) {
      case 'timeout':
        return 'The request timed out. Please try again.';
      case 'network':
        return 'Unable to connect to the AI service. Please check your connection.';
      case 'invalid_json':
        return 'The AI response was invalid. Please try again.';
      case 'schema_mismatch':
        return 'The AI response format was unexpected. Please try again.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
}
