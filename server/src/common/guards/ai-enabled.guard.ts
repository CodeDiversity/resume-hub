import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiEnabledGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(_context: ExecutionContext): boolean {
    const aiEnabledStr = this.configService.get<string>('AI_ENABLED');

    // Default to true if not specified, or check for "true" (case-insensitive)
    const isAiEnabled = aiEnabledStr
      ? aiEnabledStr.toLowerCase() === 'true'
      : true;

    if (!isAiEnabled) {
      throw new ServiceUnavailableException({
        message: 'AI features are currently disabled',
        errorCode: 'AI_DISABLED',
      });
    }

    return true;
  }
}
