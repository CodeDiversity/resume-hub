import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// Global interviews controller for stats - returns all user interviews
@Controller('interviews')
@UseGuards(JwtAuthGuard)
export class GlobalInterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Get()
  findAll(@Request() req) {
    return this.interviewsService.findAllForUser(req.user.id);
  }
}

@Controller('applications/:applicationId/interviews')
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Post()
  create(
    @Request() req,
    @Param('applicationId') applicationId: string,
    @Body() createInterviewDto: CreateInterviewDto,
  ) {
    return this.interviewsService.create(applicationId, req.user.id, createInterviewDto);
  }

  @Get()
  findAll(
    @Request() req,
    @Param('applicationId') applicationId: string,
  ) {
    return this.interviewsService.findAllByApplication(applicationId, req.user.id);
  }

  @Get(':id')
  findOne(
    @Request() req,
    @Param('applicationId') applicationId: string,
    @Param('id') id: string,
  ) {
    return this.interviewsService.findOne(id, applicationId, req.user.id);
  }

  @Patch(':id')
  update(
    @Request() req,
    @Param('applicationId') applicationId: string,
    @Param('id') id: string,
    @Body() updateInterviewDto: UpdateInterviewDto,
  ) {
    return this.interviewsService.update(id, applicationId, req.user.id, updateInterviewDto);
  }

  @Delete(':id')
  remove(
    @Request() req,
    @Param('applicationId') applicationId: string,
    @Param('id') id: string,
  ) {
    return this.interviewsService.remove(id, applicationId, req.user.id);
  }
}
