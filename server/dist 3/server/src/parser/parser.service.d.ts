import { BulletsService } from '../bullets/bullets.service';
import { KeywordMatch, KeywordAnalysis, UserProfile, Provenance, BulletLibrary } from './types';
import { ParserEngineService } from './parser-engine.service';
import { ExtractJobResponse } from './dto/extract-job.dto';
export declare class ParserService {
    private readonly bulletsService;
    private readonly parserEngineService;
    constructor(bulletsService: BulletsService, parserEngineService: ParserEngineService);
    mapProfileToKeywords(profile: UserProfile): Map<string, {
        maxScore: number;
        provenance: Provenance[];
    }>;
    extractKeywords(text: string): KeywordMatch[];
    extractResponsibilities(text: string): string[];
    extractBulletKeywords(userId: string): Promise<string[]>;
    analyzeJobDescription(jobDescription: string, profile: UserProfile, library?: BulletLibrary): KeywordAnalysis;
    extractJobFields(rawText: string): ExtractJobResponse;
    private extractTitle;
    private extractCompany;
    private extractLocation;
    private extractRemoteStatus;
}
