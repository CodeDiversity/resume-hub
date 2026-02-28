import { IsEmail, IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateLeadDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  roleSeeking: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  volume: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  currentTool: string;
}
