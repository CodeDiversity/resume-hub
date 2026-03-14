import { ConfigService } from '@nestjs/config';
import { AiEnabledGuard } from './ai-enabled.guard';
import { ExecutionContext, ServiceUnavailableException } from '@nestjs/common';

describe('AiEnabledGuard', () => {
  let guard: AiEnabledGuard;
  let configService: ConfigService;

  beforeEach(() => {
    configService = {
      get: jest.fn(),
    } as any;
    guard = new AiEnabledGuard(configService);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should allow activation when AI_ENABLED is true', () => {
    (configService.get as jest.Mock).mockReturnValue('true');
    const context = {} as ExecutionContext;
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow activation when AI_ENABLED is true (case-insensitive)', () => {
    (configService.get as jest.Mock).mockReturnValue('TRUE');
    const context = {} as ExecutionContext;
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow activation when AI_ENABLED is not set (default true)', () => {
    (configService.get as jest.Mock).mockReturnValue(undefined);
    const context = {} as ExecutionContext;
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should throw ServiceUnavailableException when AI_ENABLED is false', () => {
    (configService.get as jest.Mock).mockReturnValue('false');
    const context = {} as ExecutionContext;
    
    expect(() => guard.canActivate(context)).toThrow(ServiceUnavailableException);
    try {
      guard.canActivate(context);
    } catch (e) {
      expect(e.getResponse()).toEqual({
        message: 'AI features are currently disabled',
        errorCode: 'AI_DISABLED',
      });
    }
  });
});
