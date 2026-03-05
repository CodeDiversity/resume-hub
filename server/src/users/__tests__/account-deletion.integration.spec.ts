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
  let prisma: any;

  const userPassword = 'CorrectPassword123';
  let userId: string;
  let mockUser: any;

  const mockPrisma = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
    bullet: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    job: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    $disconnect: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        UsersService, 
        DataExportService, 
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    
    // Setup mock data
    userId = 'test-user-id';
    const hashedPassword = await bcrypt.hash(userPassword, 10);
    mockUser = {
      id: userId,
      email: 'test@example.com',
      password: hashedPassword,
      fullName: 'Test User',
    };

    // Default mock implementations
    mockPrisma.user.findUnique.mockResolvedValue(mockUser);
    mockPrisma.user.create.mockResolvedValue(mockUser);
    mockPrisma.bullet.findMany.mockResolvedValue([{ id: 'b1' }]);
    mockPrisma.job.findMany.mockResolvedValue([{ id: 'j1' }]);
  });

  it('should throw UnauthorizedException when password is incorrect', async () => {
    const dto: DeleteUserDto = { password: 'WrongPassword' };
    const req = { user: { id: userId } };

    await expect(controller.deleteAccount(req, dto)).rejects.toThrow(UnauthorizedException);
    
    // Verify user still exists in "database" (mock wasn't called to delete)
    expect(mockPrisma.user.delete).not.toHaveBeenCalled();
  });

  it('should delete user when password is correct', async () => {
    const dto: DeleteUserDto = { password: userPassword };
    const req = { user: { id: userId } };

    // Update findUnique to return null AFTER delete is called
    // In a real integration test this happens automatically. 
    // Here we just verify the delete call was made with correct params.
    mockPrisma.user.delete.mockResolvedValue(mockUser);

    const result = await controller.deleteAccount(req, dto);
    expect(result).toEqual({ success: true });

    // Verify user delete was called
    expect(mockPrisma.user.delete).toHaveBeenCalledWith({
      where: { id: userId },
    });
  });

  it('should throw NotFoundException if user id is invalid', async () => {
    const dto: DeleteUserDto = { password: userPassword };
    const req = { user: { id: 'non-existent-id' } };

    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(controller.deleteAccount(req, dto)).rejects.toThrow(NotFoundException);
  });
});
