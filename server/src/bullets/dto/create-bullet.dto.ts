import { IsString, IsOptional, IsArray, IsInt, Min, Max } from 'class-validator';

export class CreateBulletDto {
  @IsString()
  text: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  strength?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class CreateFromTemplateDto {
  @IsString()
  templateId: string;

  @IsString()
  action: string;

  @IsString()
  result: string;

  @IsOptional()
  @IsString()
  metrics?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
