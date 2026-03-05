import { IsOptional, IsString, IsUrl, Length, MaxLength, Matches } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsString()
  @Length(7, 25)
  @Matches(/^[0-9+().\-\s]+$/, {
    message: 'phone can only contain digits, spaces, and + ( ) . - characters',
  })
  phone?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(2048)
  linkedInUrl?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(2048)
  portfolioUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  state?: string;
}
