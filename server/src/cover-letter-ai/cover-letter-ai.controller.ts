import { Controller, Post, Body, UseGuards, UsePipes, Request } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { CoverLetterAiService } from './cover-letter-ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiEnabledGuard } from '../common/guards/ai-enabled.guard';
import { ExtractKeywordsDto } from './dto/extract-keywords.dto';
import { GenerateDraftDto } from './dto/generate-draft.dto';

interface RequestWithUser extends Request {
  user: { id: string };
}

@Controller('coverLetters/ai')
@UseGuards(JwtAuthGuard, AiEnabledGuard)
export class CoverLetterAiController {
  constructor(private readonly coverLetterAiService: CoverLetterAiService) {}

  @Post('keywords')
  async extractKeywords(@Body() dto: ExtractKeywordsDto, @Request() req: RequestWithUser) {
    return this.coverLetterAiService.extractKeywords(req.user.id, dto);
  }

  @Post('draft')
  async generateDraft(@Body() dto: GenerateDraftDto, @Request() req: RequestWithUser) {
    return this.coverLetterAiService.generateDraft(req.user.id, dto);
  }
}
