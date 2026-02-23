import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadDto } from './dto/create-lead.dto';
export declare class LeadsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createLeadDto: CreateLeadDto): Promise<{
        email: string;
        roleSeeking: string;
        volume: string;
        currentTool: string;
        id: string;
        createdAt: Date;
    }>;
}
