import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiEnabledGuard } from '../common/guards/ai-enabled.guard';
import { IsString, MaxLength } from 'class-validator';
import { JobAnalysisOrchestratorService } from '../analysis/job-analysis-orchestrator.service';

class AnalyzeJobDescriptionDto {
  @IsString()
  @MaxLength(255)
  jobId: string;
}

@Controller('parser')
export class ParserController {
  constructor(private readonly jobAnalysisOrchestratorService: JobAnalysisOrchestratorService) { }

  @UseGuards(JwtAuthGuard, AiEnabledGuard)
  @Post('analyze')
  async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
    const { jobId } = body;
    const userId = req.user.id;

    const analysis = await this.jobAnalysisOrchestratorService.analyzeSavedJobDescription(jobId, userId);

    return analysis;
  }
}
