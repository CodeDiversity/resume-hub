import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ParserService } from './parser.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString, MaxLength } from 'class-validator';

class AnalyzeJobDescriptionDto {
  @IsString()
  @MaxLength(255)
  jobId: string;
}

@Controller('parser')
export class ParserController {
  constructor(private parserService: ParserService) { }

  @UseGuards(JwtAuthGuard)
  @Post('analyze')
  async analyzeJobDescription(@Request() req, @Body() body: AnalyzeJobDescriptionDto) {
    const { jobId } = body;
    const userId = req.user.id;

    const analysis = await this.parserService.analyzeSavedJobDescription(jobId, userId);

    return analysis;
  }
}
