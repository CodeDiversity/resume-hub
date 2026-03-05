import { Body, Controller, Get, Param, Patch, Delete, UseGuards, Request, ForbiddenException, HttpCode, HttpStatus } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { DeleteUserDto } from './dto/delete-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) { }

  @Get('me')
  async me(@Request() req: any) {
    return this.usersService.findMyProfile(req.user.id);
  }

  @Patch('me')
  async updateMe(@Request() req: any, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateMyProfile(req.user.id, dto);
  }

  @Patch('me/email')
  async updateEmail(@Request() req: any, @Body() dto: UpdateEmailDto) {
    return this.usersService.updateEmail(req.user.id, dto);
  }

  @Patch('me/password')
  async updatePassword(@Request() req: any, @Body() dto: UpdatePasswordDto) {
    return this.usersService.updatePassword(req.user.id, dto);
  }

  @Delete('me')
  @HttpCode(HttpStatus.OK)
  async deleteAccount(@Request() req: any, @Body() dto: DeleteUserDto) {
    return this.usersService.deleteAccount(req.user.id, dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    // Ensure users can only access their own data
    if (req.user.id !== id) {
      throw new ForbiddenException('Unauthorized access to user data');
    }
    return this.usersService.findById(id);
  }
}
