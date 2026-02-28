import { IsString, IsOptional, IsArray, IsInt, Min, Max, MaxLength, ArrayMaxSize } from 'class-validator';

export class CreateBulletDto {
  @IsString()
  @MaxLength(2000)
  text: string;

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
}

export class CreateFromTemplateDto {
  @IsString()
  @MaxLength(255)
  templateId: string;

  @IsString()
  @MaxLength(500)
  action: string;

  @IsString()
  @MaxLength(500)
  result: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  metrics?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  tags?: string[];
}
