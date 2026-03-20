import { IsString, IsOptional, IsArray, IsInt, Min, Max, MaxLength, ArrayMaxSize, IsBoolean } from 'class-validator';

export class UpdateBulletDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  text?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  strength?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  isAiOptimized?: boolean;

  @IsOptional()
  @IsString()
  lastUpdatedAt?: string;
}
