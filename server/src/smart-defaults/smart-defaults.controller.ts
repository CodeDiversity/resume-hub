import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { IsArray, IsString, IsOptional } from 'class-validator';
import { SmartDefaultsService } from './smart-defaults.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

class SaveSelectionsDto {
  @IsArray()
  @IsString({ each: true })
  skillIds: string[];

  @IsArray()
  @IsString({ each: true })
  projectIds: string[];

  @IsArray()
  @IsString({ each: true })
  bulletIds: string[];
}

@Controller('smart-defaults')
@UseGuards(JwtAuthGuard)
export class SmartDefaultsController {
  constructor(private readonly smartDefaultsService: SmartDefaultsService) {}

  @Get('selections')
  async getSelections(@Request() req: any) {
    return this.smartDefaultsService.getLastUsedSelections(req.user.id);
  }

  @Post('selections')
  @HttpCode(HttpStatus.OK)
  async saveSelections(@Request() req: any, @Body() dto: SaveSelectionsDto) {
    return this.smartDefaultsService.saveLastUsedSelections(req.user.id, {
      skillIds: dto.skillIds,
      projectIds: dto.projectIds,
      bulletIds: dto.bulletIds,
    });
  }
}
