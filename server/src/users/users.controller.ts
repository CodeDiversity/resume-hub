import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    // Ensure users can only access their own data
    if (req.user.id !== id) {
      throw new Error('Unauthorized access to user data');
    }
    return this.usersService.findById(id);
  }

  @Get()
  async findAll() {
    return this.usersService.findAll();
  }
}
