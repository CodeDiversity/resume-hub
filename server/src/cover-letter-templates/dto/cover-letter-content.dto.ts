import { IsString, IsArray, ArrayMinSize } from 'class-validator';

export class CoverLetterContentDto {
  @IsString()
  salutation: string;

  @IsString()
  opening: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  body: string[];

  @IsString()
  closing: string;

  @IsString()
  signature: string;
}