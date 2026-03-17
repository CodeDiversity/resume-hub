import { PrismaService } from '../prisma/prisma.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
export declare class InterviewsService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    create(applicationId: string, userId: string, dto: CreateInterviewDto): Promise<{
        application: {
            job: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                company: string;
                title: string;
                location: string | null;
                remoteStatus: import(".prisma/client").$Enums.RemoteStatus;
                jobDescription: string | null;
                jobUrl: string | null;
                dateFound: Date;
                keywords: import("@prisma/client/runtime/library").JsonValue | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            jobId: string;
            resumeId: string | null;
            stage: import(".prisma/client").$Enums.ApplicationStage;
            respondedAt: Date | null;
            notes: string | null;
            appliedDate: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        type: import(".prisma/client").$Enums.InterviewType;
        updatedAt: Date;
        notes: string | null;
        interviewer: string;
        interviewerEmail: string | null;
        scheduledDate: Date;
        roundNumber: number;
        outcome: import(".prisma/client").$Enums.InterviewOutcome | null;
        deletedAt: Date | null;
        applicationId: string;
    }>;
    findAllByApplication(applicationId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        type: import(".prisma/client").$Enums.InterviewType;
        updatedAt: Date;
        notes: string | null;
        interviewer: string;
        interviewerEmail: string | null;
        scheduledDate: Date;
        roundNumber: number;
        outcome: import(".prisma/client").$Enums.InterviewOutcome | null;
        deletedAt: Date | null;
        applicationId: string;
    }[]>;
    findOne(id: string, applicationId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        type: import(".prisma/client").$Enums.InterviewType;
        updatedAt: Date;
        notes: string | null;
        interviewer: string;
        interviewerEmail: string | null;
        scheduledDate: Date;
        roundNumber: number;
        outcome: import(".prisma/client").$Enums.InterviewOutcome | null;
        deletedAt: Date | null;
        applicationId: string;
    }>;
    update(id: string, applicationId: string, userId: string, dto: UpdateInterviewDto): Promise<{
        id: string;
        createdAt: Date;
        type: import(".prisma/client").$Enums.InterviewType;
        updatedAt: Date;
        notes: string | null;
        interviewer: string;
        interviewerEmail: string | null;
        scheduledDate: Date;
        roundNumber: number;
        outcome: import(".prisma/client").$Enums.InterviewOutcome | null;
        deletedAt: Date | null;
        applicationId: string;
    }>;
    remove(id: string, applicationId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        type: import(".prisma/client").$Enums.InterviewType;
        updatedAt: Date;
        notes: string | null;
        interviewer: string;
        interviewerEmail: string | null;
        scheduledDate: Date;
        roundNumber: number;
        outcome: import(".prisma/client").$Enums.InterviewOutcome | null;
        deletedAt: Date | null;
        applicationId: string;
    }>;
    cascadeDelete(applicationId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    findAllForUser(userId: string): Promise<{
        id: string;
        createdAt: Date;
        type: import(".prisma/client").$Enums.InterviewType;
        updatedAt: Date;
        notes: string;
        interviewer: string;
        interviewerEmail: string;
        scheduledDate: Date;
        roundNumber: number;
        outcome: import(".prisma/client").$Enums.InterviewOutcome;
        applicationId: string;
    }[]>;
}
