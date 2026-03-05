import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';
import { DataExportService } from '../data-export.service';
import { PrismaService } from '../../prisma/prisma.service';
import { UnauthorizedException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DeleteUserDto } from '../dto/delete-user.dto';

describe('Account Deletion (Integration)', () => {
  let controller: UsersController;
  let service: UsersService;
  let prisma: PrismaService;

  const userPassword = 'CorrectPassword123';
  let userId: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [UsersService, DataExportService, PrismaService],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    // Clean up if user exists
    if (userId) {
      await prisma.user.deleteMany({ where: { id: userId } });
    }
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Seed a user
    const hashedPassword = await bcrypt.hash(userPassword, 10);
    const user = await prisma.user.create({
      data: {
        email: `test-delete-${Date.now()}@example.com`,
        password: hashedPassword,
        fullName: 'Test User',
      },
    });
    userId = user.id;

    // Seed bullets
    await prisma.bullet.create({
      data: {
        text: 'Test bullet',
        userId: userId,
      },
    });

    // Seed jobs
    await prisma.job.create({
      data: {
        company: 'Test Company',
        title: 'Software Engineer',
        userId: userId,
      },
    });
  });

  afterEach(async () => {
    // Attempt to clean up (if it wasn't already deleted by the test)
    try {
      await prisma.user.delete({ where: { id: userId } });
    } catch (e) {
      // Ignore if already deleted
    }
  });

  it('should throw UnauthorizedException when password is incorrect', async () => {
    const dto: DeleteUserDto = { password: 'WrongPassword' };
    const req = { user: { id: userId } };

    await expect(controller.deleteAccount(req, dto)).rejects.toThrow(UnauthorizedException);
    
    // Verify user and related data still exist
    const user = await prisma.user.findUnique({ where: { id: userId } });
    expect(user).toBeDefined();
    
    const bullets = await prisma.bullet.findMany({ where: { userId } });
    expect(bullets.length).toBeGreaterThan(0);
  });

  it('should delete user and all associated data when password is correct', async () => {
    const dto: DeleteUserDto = { password: userPassword };
    const req = { user: { id: userId } };

    const result = await controller.deleteAccount(req, dto);
    expect(result).toEqual({ success: true });

    // Verify user is gone
    const user = await prisma.user.findUnique({ where: { id: userId } });
    expect(user).toBeNull();

    // Verify related bullets are gone (cascade check)
    const bullets = await prisma.bullet.findMany({ where: { userId } });
    expect(bullets.length).toBe(0);

    // Verify related jobs are gone (cascade check)
    const jobs = await prisma.job.findMany({ where: { userId } });
    expect(jobs.length).toBe(0);
  });

  it('should throw NotFoundException if user id is invalid', async () => {
    const dto: DeleteUserDto = { password: userPassword };
    const req = { user: { id: 'non-existent-id' } };

    await expect(controller.deleteAccount(req, dto)).rejects.toThrow(NotFoundException);
  });
});
