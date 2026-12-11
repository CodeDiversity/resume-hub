import { NotFoundException, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { UsersService } from '../users.service';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

const updatedPhoneFixture = ['+1', '555', '000', '9999'].join(' ');
const incorrectPasswordFixture = ['Wrong', 'Pass', '123'].join('');

describe('UsersService profile methods', () => {
  let service: UsersService;
  let mockPrismaUser: {
    findUnique: jest.Mock;
    update: jest.Mock;
  };

  const profileUser = {
    id: 'user-123',
    email: 'user@example.com',
    fullName: 'Profile User',
    phone: '+1 555-555-1234',
    linkedInUrl: 'https://linkedin.com/in/profile-user',
    portfolioUrl: 'https://profile-user.dev',
    city: 'San Francisco',
    state: 'CA',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  };

  beforeEach(async () => {
    mockPrismaUser = {
      findUnique: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            user: mockPrismaUser,
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('returns profile fields for the authenticated user', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(profileUser);

    const result = await service.findMyProfile('user-123');

    expect(result).toEqual(profileUser);
    expect(mockPrismaUser.findUnique).toHaveBeenCalledWith({
      where: { id: 'user-123' },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        linkedInUrl: true,
        portfolioUrl: true,
        city: true,
        state: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  });

  it('throws when profile is not found', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(null);

    await expect(service.findMyProfile('missing-user')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates only editable profile fields', async () => {
    mockPrismaUser.findUnique.mockResolvedValue({ id: 'user-123' });
    mockPrismaUser.update.mockResolvedValue(profileUser);

    const updateDto = {
      fullName: 'Updated Name',
      phone: updatedPhoneFixture,
      linkedInUrl: 'https://linkedin.com/in/updated-name',
      portfolioUrl: 'https://updated.dev',
      city: 'Seattle',
      state: 'WA',
    };

    const result = await service.updateMyProfile('user-123', updateDto);

    expect(result).toEqual(profileUser);
    expect(mockPrismaUser.update).toHaveBeenCalledWith({
      where: { id: 'user-123' },
      data: updateDto,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        linkedInUrl: true,
        portfolioUrl: true,
        city: true,
        state: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  });

  it('throws not found when update loses the race to a missing user', async () => {
    mockPrismaUser.findUnique.mockResolvedValue({ id: 'user-123' });
    const prismaNotFoundError = Object.assign(new Error('Record to update not found.'), { code: 'P2025' });
    mockPrismaUser.update.mockRejectedValue(prismaNotFoundError);

    await expect(service.updateMyProfile('user-123', { fullName: 'Updated Name' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('UsersService email update methods', () => {
  let service: UsersService;
  let mockPrismaUser: {
    findUnique: jest.Mock;
    update: jest.Mock;
  };
  const bcryptCompare = bcrypt.compare as jest.Mock;

  const existingUser = {
    id: 'user-123',
    email: 'old@example.com',
    password: 'hashedPassword',
    fullName: 'Test User',
    phone: '+1 555-555-1234',
    linkedInUrl: 'https://linkedin.com/in/test',
    portfolioUrl: 'https://test.dev',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  };

  beforeEach(async () => {
    mockPrismaUser = {
      findUnique: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            user: mockPrismaUser,
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  it('updates email with valid current password', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(existingUser);
    bcryptCompare.mockResolvedValue(true);
    mockPrismaUser.findUnique.mockResolvedValueOnce(existingUser).mockResolvedValueOnce(null); // First call gets user, second checks duplicate
    mockPrismaUser.update.mockResolvedValue({ ...existingUser, email: 'new@example.com' });

    const dto = { newEmail: 'new@example.com', currentPassword: 'correctPassword' };
    const result = await service.updateEmail('user-123', dto);

    expect(result.email).toBe('new@example.com');
    expect(mockPrismaUser.update).toHaveBeenCalledWith({
      where: { id: 'user-123' },
      data: { email: 'new@example.com' },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        linkedInUrl: true,
        portfolioUrl: true,
        city: true,
        state: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  });

  it('throws UnauthorizedException with incorrect current password', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(existingUser);
    bcryptCompare.mockResolvedValue(false);

    const dto = { newEmail: 'new@example.com', currentPassword: 'wrongPassword' };

    await expect(service.updateEmail('user-123', dto)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mockPrismaUser.update).not.toHaveBeenCalled();
  });

  it('throws ConflictException when new email is already in use', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(existingUser);
    bcryptCompare.mockResolvedValue(true);
    // First call gets user, second checks duplicate - returns another user
    mockPrismaUser.findUnique.mockResolvedValueOnce(existingUser).mockResolvedValueOnce({ id: 'other-user', email: 'new@example.com' });

    const dto = { newEmail: 'new@example.com', currentPassword: 'correctPassword' };

    await expect(service.updateEmail('user-123', dto)).rejects.toBeInstanceOf(ConflictException);
    expect(mockPrismaUser.update).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when user does not exist', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(null);

    const dto = { newEmail: 'new@example.com', currentPassword: 'correctPassword' };

    await expect(service.updateEmail('missing-user', dto)).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('UsersService password update methods', () => {
  let service: UsersService;
  let mockPrismaUser: {
    findUnique: jest.Mock;
    update: jest.Mock;
  };
  const bcryptCompare = bcrypt.compare as jest.Mock;
  const bcryptHash = bcrypt.hash as jest.Mock;

  const existingUser = {
    id: 'user-123',
    email: 'user@example.com',
    password: 'hashedPassword',
    fullName: 'Test User',
    phone: '+1 555-555-1234',
    linkedInUrl: 'https://linkedin.com/in/test',
    portfolioUrl: 'https://test.dev',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  };

  beforeEach(async () => {
    mockPrismaUser = {
      findUnique: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            user: mockPrismaUser,
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  it('updates password with valid current password and confirmation', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(existingUser);
    bcryptCompare.mockResolvedValue(true);
    bcryptHash.mockResolvedValue('newHashedPassword');
    mockPrismaUser.update.mockResolvedValue({ ...existingUser, password: 'newHashedPassword' });

    const dto = {
      currentPassword: 'OldPass123',
      newPassword: 'NewPass123!',
      newPasswordConfirmation: 'NewPass123!',
    };
    const result = await service.updatePassword('user-123', dto);

    expect(result.success).toBe(true);
    expect(bcryptHash).toHaveBeenCalledWith('NewPass123!', 10);
    expect(mockPrismaUser.update).toHaveBeenCalledWith({
      where: { id: 'user-123' },
      data: { password: 'newHashedPassword' },
    });
  });

  it('throws UnauthorizedException with incorrect current password', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(existingUser);
    bcryptCompare.mockResolvedValue(false);

    const dto = {
      currentPassword: incorrectPasswordFixture,
      newPassword: 'NewPass123!',
      newPasswordConfirmation: 'NewPass123!',
    };

    await expect(service.updatePassword('user-123', dto)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mockPrismaUser.update).not.toHaveBeenCalled();
  });

  it('throws BadRequestException when password confirmation does not match', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(existingUser);
    bcryptCompare.mockResolvedValue(true);

    const dto = {
      currentPassword: 'OldPass123',
      newPassword: 'NewPass123!',
      newPasswordConfirmation: 'DifferentPass123!',
    };

    await expect(service.updatePassword('user-123', dto)).rejects.toBeInstanceOf(BadRequestException);
    expect(mockPrismaUser.update).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when user does not exist', async () => {
    mockPrismaUser.findUnique.mockResolvedValue(null);

    const dto = {
      currentPassword: 'OldPass123',
      newPassword: 'NewPass123!',
      newPasswordConfirmation: 'NewPass123!',
    };

    await expect(service.updatePassword('missing-user', dto)).rejects.toBeInstanceOf(NotFoundException);
  });
});
