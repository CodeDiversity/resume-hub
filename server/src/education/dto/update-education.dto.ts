import { IsString, IsOptional, IsDateString, IsNumber, MaxLength } from 'class-validator';

export class UpdateEducationDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  institution?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  degree?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  fieldOfStudy?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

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
