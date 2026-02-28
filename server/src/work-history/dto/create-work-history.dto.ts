import { IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateWorkHistoryDto {
  @IsString()
  @MaxLength(200)
  company: string;

  @IsString()
  @MaxLength(200)
  title: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;
}
