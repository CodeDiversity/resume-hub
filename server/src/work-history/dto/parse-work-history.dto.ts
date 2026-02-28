import { IsString, MaxLength } from 'class-validator';

export class ParseWorkHistoryDto {
  @IsString()
  @MaxLength(50000)
  text: string;
}
