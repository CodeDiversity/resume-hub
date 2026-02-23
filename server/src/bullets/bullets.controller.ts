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
import { CreateBulletDto } from './dto/create-bullet.dto';
import { UpdateBulletDto } from './dto/update-bullet.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('bullets')
@UseGuards(JwtAuthGuard)
export class BulletsController {
  constructor(private readonly bulletsService: BulletsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createBulletDto: CreateBulletDto) {
    return this.bulletsService.create(req.user.id, createBulletDto);
  }

  @Get()
  async findAll(@Request() req: any, @Query('tags') tags?: string) {
    const tagFilters = tags ? tags.split(',') : undefined;
    return this.bulletsService.findAll(req.user.id, tagFilters);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.bulletsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateBulletDto: UpdateBulletDto,
  ) {
    return this.bulletsService.update(id, req.user.id, updateBulletDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.bulletsService.remove(id, req.user.id);
  }
}
