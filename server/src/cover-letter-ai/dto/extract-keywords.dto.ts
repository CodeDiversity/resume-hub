import { IsString, MaxLength } from 'class-validator';

export class ExtractKeywordsDto {
  @IsString()
  @MaxLength(10000)
  jobDescription: string;
}
