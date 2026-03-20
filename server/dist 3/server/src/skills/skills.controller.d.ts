import { SkillsService } from './skills.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
export declare class SkillsController {
    private readonly skillsService;
    constructor(skillsService: SkillsService);
    create(req: any, createDto: CreateSkillDto): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
    findAll(req: any): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }[]>;
    findByCategory(req: any, category: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }[]>;
    findOne(req: any, id: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
    update(req: any, id: string, updateDto: UpdateSkillDto): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
    remove(req: any, id: string): Promise<{
        id: string;
        name: string;
        category: import(".prisma/client").$Enums.SkillCategory;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        proficiency: import(".prisma/client").$Enums.Proficiency;
    }>;
}
