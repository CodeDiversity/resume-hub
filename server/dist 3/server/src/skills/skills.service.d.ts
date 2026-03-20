import { PrismaService } from '../prisma/prisma.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { SkillCategory } from '@prisma/client';
export declare class SkillsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, createDto: CreateSkillDto): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
    findAll(userId: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }[]>;
    findByCategory(userId: string, category: SkillCategory): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }[]>;
    findOne(id: string, userId: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
    update(id: string, userId: string, updateDto: UpdateSkillDto): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
    remove(id: string, userId: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
}
