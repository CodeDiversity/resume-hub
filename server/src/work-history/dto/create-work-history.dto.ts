import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateWorkHistoryDto {
  @IsString()
  company: string;

  @IsString()
  title: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
