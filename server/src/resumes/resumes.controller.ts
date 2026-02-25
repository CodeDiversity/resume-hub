import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { CreateResumeDto, UpdateResumeDto } from './resumes.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';


interface RequestWithUser extends Request {
  user: { userId: string };
}

@Controller('resumes')
@UseGuards(JwtAuthGuard)
export class ResumesController {
  constructor(private resumesService: ResumesService) {}

  @Get()
  findAll(@Request() req: RequestWithUser) {
    return this.resumesService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.resumesService.findOne(id, req.user.userId);
  }

  @Post()
  create(@Body() data: CreateResumeDto, @Request() req: RequestWithUser) {
    return this.resumesService.create(req.user.userId, data);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() data: UpdateResumeDto,
    @Request() req: RequestWithUser,
  ) {
    return this.resumesService.update(id, req.user.userId, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.resumesService.remove(id, req.user.userId);
  }
}
