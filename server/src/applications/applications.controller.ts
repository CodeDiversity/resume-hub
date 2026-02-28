import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationQueryDto } from '../common/pagination.dto';

@Controller('applications')
@UseGuards(JwtAuthGuard)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) { }

  @Post()
  create(@Request() req, @Body() createApplicationDto: CreateApplicationDto) {
    return this.applicationsService.create(req.user.id, createApplicationDto);
  }

  @Get()
  findAll(@Request() req, @Query('stage') stage?: string, @Query() pagination?: PaginationQueryDto) {
    if (stage) {
      return this.applicationsService.findByStage(req.user.id, stage, pagination?.page, pagination?.limit);
    }
    return this.applicationsService.findAll(req.user.id, pagination?.page, pagination?.limit);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.applicationsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateApplicationDto: UpdateApplicationDto,
  ) {
    return this.applicationsService.update(id, req.user.id, updateApplicationDto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.applicationsService.remove(id, req.user.id);
  }
}
