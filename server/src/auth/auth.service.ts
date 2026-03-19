import { Injectable, UnauthorizedException, ConflictException, Logger, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from '@shared/forms/auth.schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) { }

  async register(registerDto: RegisterDto) {
    const { email, password } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      this.logger.warn(`Registration failed: email already exists - ${email}`);
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    // Generate JWT
    this.logger.log(`User registered successfully: ${email}`);
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      this.logger.warn(`Login failed: no account found for email - ${email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      this.logger.warn(`Login failed: invalid password for email - ${email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT
    this.logger.log(`User logged in successfully: ${email}`);
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const { email } = dto;

    // Find user by email (if exists - DON'T reveal if user exists)
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // Always return generic success message to prevent email enumeration
    if (!user) {
      this.logger.warn(`Forgot password requested for non-existent email: ${email}`);
      return { message: 'If an account exists with this email, a reset link has been sent.' };
    }

    // Delete any existing unused tokens for this user
    await this.prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(token, 10);

    // Set expiry to 1 hour from now
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    // Create token record
    await this.prisma.passwordResetToken.create({
      data: {
        token: hashedToken,
        userId: user.id,
        expiresAt,
      },
    });

    // Log reset link to console (dev mode)
    const resetLink = `http://localhost:3001/reset-password/${token}`;
    this.logger.log(`Password reset requested for ${email}`);
    this.logger.log(`Reset link: ${resetLink}`);

    // In production, you would send an email here
    // await this.sendResetEmail(email, resetLink);

    return { message: 'If an account exists with this email, a reset link has been sent.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { token, newPassword } = dto;

    // Find valid token record (not used, not expired)
    const tokenRecord = await this.prisma.passwordResetToken.findFirst({
      where: {
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: {
        user: true,
      },
    });

    if (!tokenRecord) {
      this.logger.warn('Invalid or expired password reset token attempted');
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Validate token hash
    const isTokenValid = await bcrypt.compare(token, tokenRecord.token);

    if (!isTokenValid) {
      this.logger.warn('Invalid password reset token attempted');
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Mark token as used
    await this.prisma.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { usedAt: new Date() },
    });

    // Hash new password
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update user password and set passwordChangedAt
    await this.prisma.user.update({
      where: { id: tokenRecord.user.id },
      data: {
        password: hashedPassword,
        passwordChangedAt: new Date(),
      },
    });

    this.logger.log(`Password reset successful for user: ${tokenRecord.user.email}`);

    return { message: 'Password has been reset successfully' };
  }
}
