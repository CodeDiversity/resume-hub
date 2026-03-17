import { PrismaService } from '../prisma/prisma.service';
export declare class DataExportService {
    private prisma;
    constructor(prisma: PrismaService);
    exportUserData(userId: string): Promise<any>;
}
