import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

export class CreateLeadDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  roleSeeking: string;

  @IsString()
  @IsNotEmpty()
  volume: string;

  @IsString()
  @IsNotEmpty()
  currentTool: string;
}
