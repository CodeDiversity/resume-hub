import { IsString, IsEnum, IsOptional, MaxLength } from 'class-validator';
import { SkillCategory, Proficiency } from '@prisma/client';

export class CreateSkillDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsEnum(SkillCategory)
  category: SkillCategory;

  @IsOptional()
  @IsEnum(Proficiency)
  proficiency?: Proficiency = Proficiency.INTERMEDIATE;
}
