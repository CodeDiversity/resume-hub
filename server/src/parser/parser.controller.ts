import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ParserService } from './parser.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AnalyzeJobDescriptionDto {
  jobId: string;
}

@Controller('parser')
export class ParserController {
  constructor(private parserService: ParserService) {}

  @UseGuards(JwtAuthGuard)
  @Post('analyze')
  async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
    const { jobId } = body;
    const userId = req.user.userId;

    const analysis = await this.parserService.analyzeJobDescription(jobId, userId);

    return analysis;
  }
}
