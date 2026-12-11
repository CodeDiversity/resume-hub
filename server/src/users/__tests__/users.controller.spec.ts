import { Test, TestingModule } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';
import { DataExportService } from '../data-export.service';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { UpdateEmailDto } from '../dto/update-email.dto';
import { UpdatePasswordDto } from '../dto/update-password.dto';

const currentPasswordFixture = ['Old', 'Pass', '123'].join('');
const invalidPasswordFixture = ['no', 'Special', '1'].join('');

describe('UsersController profile routes', () => {
  let controller: UsersController;
  let usersService: {
    findMyProfile: jest.Mock;
    updateMyProfile: jest.Mock;
    findById: jest.Mock;
    updateEmail: jest.Mock;
    updatePassword: jest.Mock;
  };
  let dataExportService: {
    exportUserData: jest.Mock;
  };

  beforeEach(async () => {
    usersService = {
      findMyProfile: jest.fn(),
      updateMyProfile: jest.fn(),
      findById: jest.fn(),
      updateEmail: jest.fn(),
      updatePassword: jest.fn(),
    };
    dataExportService = {
      exportUserData: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
        },
        {
          provide: DataExportService,
          useValue: dataExportService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('delegates GET /users/me using authenticated user id', async () => {
    const response = { id: 'user-123', email: 'user@example.com' };
    usersService.findMyProfile.mockResolvedValue(response);

    const req = { user: { id: 'user-123' } };
    const result = await controller.me(req);

    expect(result).toEqual(response);
    expect(usersService.findMyProfile).toHaveBeenCalledWith('user-123');
  });

  it('delegates PATCH /users/me using authenticated user id', async () => {
    const response = { id: 'user-123', email: 'user@example.com', fullName: 'Updated Name' };
    usersService.updateMyProfile.mockResolvedValue(response);

    const req = { user: { id: 'user-123' } };
    const dto: UpdateProfileDto = { fullName: 'Updated Name' };
    const result = await controller.updateMe(req, dto);

    expect(result).toEqual(response);
    expect(usersService.updateMyProfile).toHaveBeenCalledWith('user-123', dto);
  });

  it('rejects invalid profile payloads via UpdateProfileDto validation', async () => {
    const invalidDto = plainToInstance(UpdateProfileDto, {
      linkedInUrl: 'not-a-valid-url',
      phone: 'abc@@@',
    });

    const errors = await validate(invalidDto);
    const failingFields = errors.map((error) => error.property);

    expect(failingFields).toContain('linkedInUrl');
    expect(failingFields).toContain('phone');
  });
});

describe('UsersController email update route', () => {
  let controller: UsersController;
  let usersService: {
    updateEmail: jest.Mock;
  };
  let dataExportService: {
    exportUserData: jest.Mock;
  };

  beforeEach(async () => {
    usersService = {
      updateEmail: jest.fn(),
    };
    dataExportService = {
      exportUserData: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
        },
        {
          provide: DataExportService,
          useValue: dataExportService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('delegates PATCH /users/me/email using authenticated user id', async () => {
    const response = { id: 'user-123', email: 'newemail@example.com' };
    usersService.updateEmail.mockResolvedValue(response);

    const req = { user: { id: 'user-123' } };
    const dto: UpdateEmailDto = { newEmail: 'newemail@example.com', currentPassword: 'currentPass123' };
    const result = await controller.updateEmail(req, dto);

    expect(result).toEqual(response);
    expect(usersService.updateEmail).toHaveBeenCalledWith('user-123', dto);
  });

  it('rejects invalid email payloads via UpdateEmailDto validation', async () => {
    const invalidDto = plainToInstance(UpdateEmailDto, {
      newEmail: 'not-an-email',
      currentPassword: '',
    });

    const errors = await validate(invalidDto);
    const failingFields = errors.map((error) => error.property);

    expect(failingFields).toContain('newEmail');
    expect(failingFields).toContain('currentPassword');
  });
});

describe('UsersController password update route', () => {
  let controller: UsersController;
  let usersService: {
    updatePassword: jest.Mock;
  };
  let dataExportService: {
    exportUserData: jest.Mock;
  };

  beforeEach(async () => {
    usersService = {
      updatePassword: jest.fn(),
    };
    dataExportService = {
      exportUserData: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
        },
        {
          provide: DataExportService,
          useValue: dataExportService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('delegates PATCH /users/me/password using authenticated user id', async () => {
    const response = { success: true, message: 'Password updated successfully' };
    usersService.updatePassword.mockResolvedValue(response);

    const req = { user: { id: 'user-123' } };
    const dto: UpdatePasswordDto = {
      currentPassword: currentPasswordFixture,
      newPassword: 'NewPass123!',
      newPasswordConfirmation: 'NewPass123!',
    };
    const result = await controller.updatePassword(req, dto);

    expect(result).toEqual(response);
    expect(usersService.updatePassword).toHaveBeenCalledWith('user-123', dto);
  });

  it('rejects invalid password payloads via UpdatePasswordDto validation', async () => {
    const invalidDto = plainToInstance(UpdatePasswordDto, {
      currentPassword: '',  // empty currentPassword fails
      newPassword: invalidPasswordFixture,  // missing special char fails
      newPasswordConfirmation: 'short',  // too short fails
    });

    const errors = await validate(invalidDto);
    const failingFields = errors.map((error) => error.property);

    expect(failingFields).toContain('currentPassword');
    expect(failingFields).toContain('newPassword');
    expect(failingFields).toContain('newPasswordConfirmation');
  });
});
