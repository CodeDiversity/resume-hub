import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
export declare class LeadsController {
    private readonly leadsService;
    constructor(leadsService: LeadsService);
    create(createLeadDto: CreateLeadDto): Promise<{
        email: string;
        roleSeeking: string;
        volume: string;
        currentTool: string;
        id: string;
        createdAt: Date;
    }>;
}
