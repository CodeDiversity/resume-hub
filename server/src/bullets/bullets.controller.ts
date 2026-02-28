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
} from '@nestjs/common';
import { BulletsService } from './bullets.service';
import { CreateBulletDto, CreateFromTemplateDto } from './dto/create-bullet.dto';
import { UpdateBulletDto } from './dto/update-bullet.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationQueryDto } from '../common/pagination.dto';

@Controller('bullets')
export class BulletsController {
  constructor(private readonly bulletsService: BulletsService) { }

  // Public endpoint - no auth required
  @Get('templates')
  async getTemplates() {
    return this.bulletsService.getTemplates();
  }

  @UseGuards(JwtAuthGuard)
  @Post('from-template')
  async createFromTemplate(
    @Request() req: any,
    @Body() createFromTemplateDto: CreateFromTemplateDto,
  ) {
    return this.bulletsService.createFromTemplate(req.user.id, createFromTemplateDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createBulletDto: CreateBulletDto) {
    return this.bulletsService.create(req.user.id, createBulletDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(
    @Request() req: any,
    @Query('tags') tags?: string,
    @Query() pagination?: PaginationQueryDto,
  ) {
    const tagFilters = tags ? tags.split(',') : undefined;
    return this.bulletsService.findAll(req.user.id, tagFilters, pagination?.page, pagination?.limit);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.bulletsService.findOne(id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateBulletDto: UpdateBulletDto,
  ) {
    return this.bulletsService.update(id, req.user.id, updateBulletDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.bulletsService.remove(id, req.user.id);
  }
}
