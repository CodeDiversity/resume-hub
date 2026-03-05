import { Body, Controller, Get, Param, Patch, Delete, UseGuards, Request, ForbiddenException, HttpCode, HttpStatus, StreamableFile, Res } from '@nestjs/common';
import { UsersService } from './users.service';
import { DataExportService } from './data-export.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { DeleteUserDto } from './dto/delete-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    private usersService: UsersService,
    private dataExportService: DataExportService
  ) { }

  @Get('me')
  async me(@Request() req: any) {
    return this.usersService.findMyProfile(req.user.id);
  }

  @Get('me/export')
  async exportMyData(@Request() req: any, @Res({ passthrough: true }) res: any): Promise<StreamableFile> {
    const data = await this.dataExportService.exportUserData(req.user.id);
    const buffer = Buffer.from(JSON.stringify(data, null, 2));
    const timestamp = new Date().toISOString().split('T')[0];

    res.set({
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="resume-hub-data-${timestamp}.json"`,
    });

    return new StreamableFile(buffer);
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
