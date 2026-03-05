import { Test, TestingModule } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';
import { UpdateProfileDto } from '../dto/update-profile.dto';

describe('UsersController profile routes', () => {
  let controller: UsersController;
  let usersService: {
    findMyProfile: jest.Mock;
    updateMyProfile: jest.Mock;
    findById: jest.Mock;
  };

  beforeEach(async () => {
    usersService = {
      findMyProfile: jest.fn(),
      updateMyProfile: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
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
