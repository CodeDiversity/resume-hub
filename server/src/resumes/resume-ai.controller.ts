import {
  Controller,
  Post,
  Body,
  UseGuards,
  UsePipes,
  Request,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ResumeAiService } from './resume-ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiEnabledGuard } from '../common/guards/ai-enabled.guard';
import { BulletRewriteRequest, BulletRewriteRequestSchema } from '@shared/ai-resume-assistant.schema';

interface RequestWithUser extends Request {
  user: { id: string };
}

/**
 * Controller for AI-powered resume editing operations.
 * Provides authenticated endpoints for bullet rewriting.
 */
@Controller('resumes/ai')
@UseGuards(JwtAuthGuard, AiEnabledGuard)
export class ResumeAiController {
  constructor(private readonly resumeAiService: ResumeAiService) {}

  /**
   * Rewrite a bullet with AI assistance.
   * POST /resumes/ai/bullet-rewrite
   *
   * Supports draft-first flows - no persisted resume required.
   * Optionally enriches with job context when jobId provided.
   */
  @Post('bullet-rewrite')
  @UsePipes(ZodValidationPipe)
  async rewriteBullet(
    @Body() request: BulletRewriteRequest,
    @Request() req: RequestWithUser,
  ) {
    return this.resumeAiService.rewriteBullet(req.user.id, request);
  }
}
