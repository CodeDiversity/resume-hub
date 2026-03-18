import { Controller, Post, Body, UseGuards, Request, UsePipes, Query } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiEnabledGuard } from '../common/guards/ai-enabled.guard';
import { IsString, MaxLength, IsOptional, IsBoolean } from 'class-validator';
import { JobAnalysisOrchestratorService } from '../analysis/job-analysis-orchestrator.service';
import { ParserService } from './parser.service';
import { ExtractJobDto, ExtractJobResponse } from './dto/extract-job.dto';

class AnalyzeJobDescriptionDto {
  @IsString()
  @MaxLength(255)
  jobId: string;
}

@Controller('parser')
export class ParserController {
  constructor(
    private readonly jobAnalysisOrchestratorService: JobAnalysisOrchestratorService,
    private readonly parserService: ParserService,
  ) { }

  /**
   * Extract structured job fields from raw job description text.
   * Public endpoint - no authentication required.
   * Optional useAi query param enables AI-assisted extraction (when AI_ENABLED=true).
   */
  @UsePipes(ZodValidationPipe)
  @Post('extract-job')
  async extractJob(
    @Body() body: ExtractJobDto,
    @Query('useAi') useAiQuery?: string,
  ): Promise<ExtractJobResponse> {
    const { text, useAi: useAiFromBody } = body;
    // Support both query param and body param
    const useAi = useAiQuery === 'true' || useAiFromBody === true;

    if (useAi) {
      return this.parserService.extractJobFieldsWithAI(text, useAi);
    }
    return this.parserService.extractJobFields(text);
  }

  @UseGuards(JwtAuthGuard, AiEnabledGuard)
  @Post('analyze')
  async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
    const { jobId } = body;
    const userId = req.user.id;

    const analysis = await this.jobAnalysisOrchestratorService.analyzeSavedJobDescription(jobId, userId);

    return analysis;
  }
}
