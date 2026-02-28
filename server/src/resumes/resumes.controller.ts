import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { CreateResumeDto, UpdateResumeDto } from './resumes.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationQueryDto } from '../common/pagination.dto';


interface RequestWithUser extends Request {
  user: { id: string };
}

@Controller('resumes')
@UseGuards(JwtAuthGuard)
export class ResumesController {
  constructor(private resumesService: ResumesService) { }

  @Get()
  findAll(@Request() req: RequestWithUser, @Query() pagination: PaginationQueryDto) {
    return this.resumesService.findAll(req.user.id, pagination.page, pagination.limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.resumesService.findOne(id, req.user.id);
  }

  @Post()
  create(@Body() data: CreateResumeDto, @Request() req: RequestWithUser) {
    return this.resumesService.create(req.user.id, data);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() data: UpdateResumeDto,
    @Request() req: RequestWithUser,
  ) {
    return this.resumesService.update(id, req.user.id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.resumesService.remove(id, req.user.id);
  }
}
