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
import { WorkHistoryService } from './work-history.service';
import { CreateWorkHistoryDto } from './dto/create-work-history.dto';
import { UpdateWorkHistoryDto } from './dto/update-work-history.dto';
import { ParseWorkHistoryDto } from './dto/parse-work-history.dto';
import { ImportWorkHistoryDto } from './dto/import-work-history.dto';
import { WorkHistoryParser, ParsedWorkHistoryEntry } from './parsers/work-history.parser';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationQueryDto } from '../common/pagination.dto';

@Controller('work-history')
@UseGuards(JwtAuthGuard)
export class WorkHistoryController {
  constructor(private readonly workHistoryService: WorkHistoryService) { }
  private parser = new WorkHistoryParser();

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req: any, @Body() createDto: CreateWorkHistoryDto) {
    try {
      return await this.workHistoryService.create(req.user.id, createDto);
    } catch (error) {
      if (error instanceof Error) {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  @Get()
  async findAll(@Request() req: any, @Query() pagination: PaginationQueryDto) {
    return this.workHistoryService.findAll(req.user.id, pagination.page, pagination.limit);
  }

  @Post('parse')
  @HttpCode(HttpStatus.OK)
  async parseWorkHistory(@Body() parseDto: ParseWorkHistoryDto) {
    const entries = this.parser.parse(parseDto.text);
    return { entries };
  }

  @Post('import')
  @HttpCode(HttpStatus.CREATED)
  async importWorkHistory(
    @Request() req: any,
    @Body() body: ImportWorkHistoryDto,
  ) {
    try {
      return await this.workHistoryService.importWorkHistory(
        req.user.id,
        body.entries,
      );
    } catch (error) {
      if (error instanceof Error) {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      }
      throw error;
    }
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.workHistoryService.findOne(id, req.user.id);
  }

  @Patch(':id')
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateDto: UpdateWorkHistoryDto,
  ) {
    try {
      return await this.workHistoryService.update(id, req.user.id, updateDto);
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
    return this.workHistoryService.remove(id, req.user.id);
  }

  // Bullet association endpoints

  @Post(':id/bullets/:bulletId')
  @HttpCode(HttpStatus.CREATED)
  async linkBullet(
    @Request() req: any,
    @Param('id') id: string,
    @Param('bulletId') bulletId: string,
  ) {
    const result = await this.workHistoryService.linkBullet(
      id,
      bulletId,
      req.user.id,
    );
    if (!result) {
      throw new HttpException(
        'Work history or bullet not found',
        HttpStatus.NOT_FOUND,
      );
    }
    return result;
  }

  @Delete(':id/bullets/:bulletId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unlinkBullet(
    @Request() req: any,
    @Param('id') id: string,
    @Param('bulletId') bulletId: string,
  ) {
    const result = await this.workHistoryService.unlinkBullet(
      id,
      bulletId,
      req.user.id,
    );
    if (!result) {
      throw new HttpException(
        'Work history or bullet not found',
        HttpStatus.NOT_FOUND,
      );
    }
    return result;
  }

  @Get(':id/bullets')
  async getBullets(
    @Request() req: any,
    @Param('id') id: string,
  ) {
    const result = await this.workHistoryService.getBulletsByWorkHistory(
      id,
      req.user.id,
    );
    if (!result) {
      throw new HttpException('Work history not found', HttpStatus.NOT_FOUND);
    }
    return result;
  }
}
