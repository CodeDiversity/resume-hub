import { IsEmail, IsString, Length } from 'class-validator';

export class UpdateEmailDto {
  @IsEmail({}, { message: 'Please enter a valid email address' })
  @IsString()
  newEmail: string;

  @IsString()
  @Length(1, 100, { message: 'Current password is required' })
  currentPassword: string;
}
