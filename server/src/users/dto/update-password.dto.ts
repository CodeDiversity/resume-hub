import { IsString, Length, Matches } from 'class-validator';

export class UpdatePasswordDto {
  @IsString()
  @Length(1, 100, { message: 'Current password is required' })
  currentPassword: string;

  @IsString()
  @Length(8, 100, { message: 'Password must be at least 8 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
  })
  newPassword: string;

  @IsString()
  @Length(8, 100, { message: 'Password must be at least 8 characters' })
  newPasswordConfirmation: string;
}
