import { StreamableFile } from '@nestjs/common';
import { UsersService } from './users.service';
import { DataExportService } from './data-export.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { DeleteUserDto } from './dto/delete-user.dto';
export declare class UsersController {
    private usersService;
    private dataExportService;
    constructor(usersService: UsersService, dataExportService: DataExportService);
    me(req: any): Promise<{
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
    exportMyData(req: any, res: any): Promise<StreamableFile>;
    updateMe(req: any, dto: UpdateProfileDto): Promise<{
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
    updateEmail(req: any, dto: UpdateEmailDto): Promise<{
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
    updatePassword(req: any, dto: UpdatePasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    deleteAccount(req: any, dto: DeleteUserDto): Promise<{
        success: boolean;
    }>;
    findOne(id: string, req: any): Promise<{
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
