import { IsString } from 'class-validator';

export class ParseWorkHistoryDto {
  @IsString()
  text: string;
}
