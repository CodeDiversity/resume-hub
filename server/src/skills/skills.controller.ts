import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { SkillsService } from './skills.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SkillCategory } from '@prisma/client';
import { PaginationQueryDto } from '../common/pagination.dto';

@Controller('skills')
@UseGuards(JwtAuthGuard)
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createDto: CreateSkillDto) {
    try {
      return await this.skillsService.create(req.user.id, createDto);
    } catch (error) {
      if (error instanceof Error) {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  @Get()
  async findAll(@Request() req: any, @Query() pagination: PaginationQueryDto) {
    return this.skillsService.findAll(req.user.id, pagination.page, pagination.limit);
  }

  @Get('category/:category')
  async findByCategory(
    @Request() req: any,
    @Param('category') category: string,
    @Query() pagination: PaginationQueryDto,
  ) {
    const validCategories: SkillCategory[] = ['TECHNICAL', 'SOFT', 'LANGUAGE', 'TOOL'];
    if (!validCategories.includes(category as SkillCategory)) {
      throw new HttpException('Invalid category', HttpStatus.BAD_REQUEST);
    }
    return this.skillsService.findByCategory(req.user.id, category as SkillCategory, pagination.page, pagination.limit);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.skillsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateDto: UpdateSkillDto,
  ) {
    try {
      return await this.skillsService.update(id, req.user.id, updateDto);
    } catch (error) {
      if (error instanceof Error) {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.skillsService.remove(id, req.user.id);
  }
}
