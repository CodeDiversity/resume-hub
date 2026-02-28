import { IsString, IsEnum, IsOptional, MaxLength } from 'class-validator';
import { SkillCategory, Proficiency } from '@prisma/client';

export class UpdateSkillDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(SkillCategory)
  category?: SkillCategory;

  @IsOptional()
  @IsEnum(Proficiency)
  proficiency?: Proficiency;
}
