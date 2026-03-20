import { InterviewsService } from './interviews.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
export declare class GlobalInterviewsController {
    private readonly interviewsService;
    constructor(interviewsService: InterviewsService);
    findAll(req: any): Promise<{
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
export declare class InterviewsController {
    private readonly interviewsService;
    constructor(interviewsService: InterviewsService);
    create(req: any, applicationId: string, createInterviewDto: CreateInterviewDto): Promise<{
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
    findAll(req: any, applicationId: string): Promise<{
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
    findOne(req: any, applicationId: string, id: string): Promise<{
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
    update(req: any, applicationId: string, id: string, updateInterviewDto: UpdateInterviewDto): Promise<{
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
    remove(req: any, applicationId: string, id: string): Promise<{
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
}
