import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  UsePipes,
  Request,
} from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import { ResumesService } from './resumes.service';
import { CreateResumeDto, TogglePublicVisibilityDto, UpdateResumeDto } from './resumes.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';


interface RequestWithUser extends Request {
  user: { id: string };
}

@Controller('resumes')
@UseGuards(JwtAuthGuard)
export class ResumesController {
  constructor(private resumesService: ResumesService) { }

  @Get()
  findAll(@Request() req: RequestWithUser) {
    return this.resumesService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.resumesService.findOne(id, req.user.id);
  }

  @Post()
  @UsePipes(ZodValidationPipe)
  create(@Body() data: CreateResumeDto, @Request() req: RequestWithUser) {
    return this.resumesService.create(req.user.id, data);
  }

  @Put(':id')
  @UsePipes(ZodValidationPipe)
  update(
    @Param('id') id: string,
    @Body() data: UpdateResumeDto,
    @Request() req: RequestWithUser,
  ) {
    return this.resumesService.update(id, req.user.id, data);
  }

  @Patch(':id/public')
  @UsePipes(ZodValidationPipe)
  togglePublicVisibility(
    @Param('id') id: string,
    @Body() data: TogglePublicVisibilityDto,
    @Request() req: RequestWithUser,
  ) {
    return this.resumesService.togglePublicVisibility(id, req.user.id, data.isPublic);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.resumesService.remove(id, req.user.id);
  }
}
