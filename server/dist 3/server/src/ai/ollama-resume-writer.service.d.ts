import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BulletRewriteRequest, BulletRewriteResponse } from '@shared/ai-resume-assistant.schema';
export type AiServiceError = {
    type: 'timeout';
    message: string;
} | {
    type: 'network';
    message: string;
} | {
    type: 'invalid_json';
    message: string;
    rawResponse?: string;
} | {
    type: 'schema_mismatch';
    message: string;
    parsedError?: unknown;
};
export type RewriteResult = {
    success: true;
    data: BulletRewriteResponse;
} | {
    success: false;
    error: AiServiceError;
};
export declare class OllamaResumeWriterService implements OnModuleInit {
    private readonly configService;
    private readonly logger;
    private config;
    constructor(configService: ConfigService);
    onModuleInit(): void;
    rewriteBullet(request: BulletRewriteRequest): Promise<RewriteResult>;
    private callOllama;
    private parseResponse;
    private validateResponse;
    private normalizeError;
}
