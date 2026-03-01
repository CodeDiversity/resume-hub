import { IsString, IsOptional, IsDateString, IsNumber, MaxLength } from 'class-validator';

export class CreateEducationDto {
  @IsString()
  @MaxLength(255)
  institution: string;

  @IsString()
  @MaxLength(100)
  degree: string;

  @IsString()
  @MaxLength(100)
  fieldOfStudy: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsOptional()
  @IsNumber()
  gpa?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  honors?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;
}
