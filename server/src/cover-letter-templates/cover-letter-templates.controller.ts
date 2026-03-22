import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CoverLetterTemplatesService } from './cover-letter-templates.service';
import { CreateCoverLetterTemplateDto } from './dto/create-cover-letter-template.dto';
import { UpdateCoverLetterTemplateDto } from './dto/update-cover-letter-template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('cover-letter-templates')
@UseGuards(JwtAuthGuard)
export class CoverLetterTemplatesController {
  constructor(private readonly service: CoverLetterTemplatesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() dto: CreateCoverLetterTemplateDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get()
  async findAll(@Request() req: any) {
    return this.service.findAll(req.user.id);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.service.findOne(id, req.user.id);
  }

  @Patch(':id')
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateCoverLetterTemplateDto,
  ) {
    return this.service.update(id, req.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.service.remove(id, req.user.id);
  }

  @Post(':id/clone')
  @HttpCode(HttpStatus.CREATED)
  async clone(@Request() req: any, @Param('id') id: string) {
    return this.service.clone(id, req.user.id);
  }
}