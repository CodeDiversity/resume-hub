import { IsEmail, IsString, Length, Matches } from 'class-validator';

export class UpdateEmailDto {
  @IsEmail({}, { message: 'Please enter a valid email address' })
  @IsString()
  newEmail: string;

  @IsString()
  @Length(8, 100, { message: 'Password must be at least 8 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  currentPassword: string;
}
