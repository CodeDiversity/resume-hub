import { IsArray, ValidateNested, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateWorkHistoryDto } from './create-work-history.dto';

export class ImportWorkHistoryDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkHistoryDto)
  @ArrayMaxSize(50)
  entries: CreateWorkHistoryDto[];
}
