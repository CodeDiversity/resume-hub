import { PrismaService } from '../prisma/prisma.service';
import { CreateTrainingDto } from './dto/create-training.dto';
import { UpdateTrainingDto } from './dto/update-training.dto';
export declare class TrainingService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, createDto: CreateTrainingDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        startDate: Date;
        endDate: Date | null;
        description: string | null;
        courseName: string;
        provider: string;
        credential: string | null;
    }>;
    findAll(userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        startDate: Date;
        endDate: Date | null;
        description: string | null;
        courseName: string;
        provider: string;
        credential: string | null;
    }[]>;
    findOne(id: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        startDate: Date;
        endDate: Date | null;
        description: string | null;
        courseName: string;
        provider: string;
        credential: string | null;
    }>;
    update(id: string, userId: string, updateDto: UpdateTrainingDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        startDate: Date;
        endDate: Date | null;
        description: string | null;
        courseName: string;
        provider: string;
        credential: string | null;
    }>;
    remove(id: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        startDate: Date;
        endDate: Date | null;
        description: string | null;
        courseName: string;
        provider: string;
        credential: string | null;
    }>;
}
