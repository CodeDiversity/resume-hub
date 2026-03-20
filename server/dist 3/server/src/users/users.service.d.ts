import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { DeleteUserDto } from './dto/delete-user.dto';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    private readonly profileSelect;
    findById(id: string): Promise<{
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findByEmail(email: string): Promise<{
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        updatedAt: Date;
    }[]>;
    findMyProfile(id: string): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        fullName: string;
        phone: string;
        linkedInUrl: string;
        portfolioUrl: string;
        city: string;
        state: string;
        updatedAt: Date;
    }>;
    updateMyProfile(id: string, dto: UpdateProfileDto): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        fullName: string;
        phone: string;
        linkedInUrl: string;
        portfolioUrl: string;
        city: string;
        state: string;
        updatedAt: Date;
    }>;
    updateEmail(id: string, dto: UpdateEmailDto): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        fullName: string;
        phone: string;
        linkedInUrl: string;
        portfolioUrl: string;
        city: string;
        state: string;
        updatedAt: Date;
    }>;
    updatePassword(id: string, dto: UpdatePasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteAccount(id: string, dto: DeleteUserDto): Promise<{
        success: boolean;
    }>;
}
