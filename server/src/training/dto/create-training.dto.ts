import { IsString, IsOptional, IsDateString, MaxLength } from 'class-validator';

export class CreateTrainingDto {
  @IsString()
  @MaxLength(255)
  courseName: string;

  @IsString()
  @MaxLength(255)
  provider: string;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  credential?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;
}
