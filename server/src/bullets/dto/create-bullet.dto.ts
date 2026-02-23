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
