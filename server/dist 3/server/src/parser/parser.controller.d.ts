import { JobAnalysisOrchestratorService } from '../analysis/job-analysis-orchestrator.service';
import { ParserService } from './parser.service';
import { ExtractJobDto, ExtractJobResponse } from './dto/extract-job.dto';
declare class AnalyzeJobDescriptionDto {
    jobId: string;
}
export declare class ParserController {
    private readonly jobAnalysisOrchestratorService;
    private readonly parserService;
    constructor(jobAnalysisOrchestratorService: JobAnalysisOrchestratorService, parserService: ParserService);
    extractJob(body: ExtractJobDto): Promise<ExtractJobResponse>;
    analyzeJobDescription(req: any, body: AnalyzeJobDescriptionDto): Promise<{
        score: number;
        summary: string;
        matched: {
            canonicalId: string;
            score: number;
            isPriority: boolean;
            provenance: {
                source: "WorkHistory" | "Project" | "Skill" | "Education" | "Training";
                detail: string;
            }[];
            category: string;
            matchType?: "exact" | "expanded" | "phrase_exact" | "phrase_partial" | "implied";
            rationale?: string;
            sourceTerms?: string[];
            scoreFactors?: {
                label: string;
                weight: number;
                rationale: string;
                kind?: "exact" | "expanded" | "phrase_exact" | "phrase_partial" | "implied" | "direct_missing" | "phrase_gap" | "implied_recommendation" | "priority" | "provenance";
            }[];
            priorityScore?: number;
            priorityFactors?: {
                gapSeverity: number;
                scoreImpact: number;
                actionability: number;
                frequency: number;
            };
        }[];
        missing: {
            canonicalId: string;
            isPriority: boolean;
            category: string;
            gapType?: "direct_missing" | "phrase_gap" | "implied_recommendation";
            rationale?: string;
            sourceTerms?: string[];
            scoreFactors?: {
                label: string;
                weight: number;
                rationale: string;
                kind?: "exact" | "expanded" | "phrase_exact" | "phrase_partial" | "implied" | "direct_missing" | "phrase_gap" | "implied_recommendation" | "priority" | "provenance";
            }[];
            priorityScore?: number;
            priorityFactors?: {
                gapSeverity: number;
                scoreImpact: number;
                actionability: number;
                frequency: number;
            };
        }[];
        suggestions: {
            id: string;
            keyword: string;
            category: "EXISTING_BULLET" | "EXISTING_SKILL" | "CONTENT_GAP";
            action: "ADD_TO_RESUME" | "CREATE_CONTENT" | "UPDATE_SKILLS";
            title: string;
            description: string;
            metadata: {
                bulletId?: string;
                skillId?: string;
                contentHint?: string;
                keyword?: string;
                category?: string;
            };
            rationale?: string;
            priorityScore?: number;
        }[];
        breakdown: {
            id: string;
            title: string;
            kind: "matched" | "missing" | "advisory";
            items: {
                canonicalId: string;
                category: string;
                title: string;
                scoreContribution: number;
                rationale: string;
                sourceTerms: string[];
                scoreFactors: {
                    label: string;
                    weight: number;
                    rationale: string;
                    kind?: "exact" | "expanded" | "phrase_exact" | "phrase_partial" | "implied" | "direct_missing" | "phrase_gap" | "implied_recommendation" | "priority" | "provenance";
                }[];
                evidence: {
                    type: "exact" | "expanded" | "phrase_exact" | "phrase_partial" | "implied";
                    sourceTerm: string;
                    matchedTerm: string;
                    canonicalId: string;
                    rationale: string;
                    weight: number;
                }[];
                matchType?: "exact" | "expanded" | "phrase_exact" | "phrase_partial" | "implied";
                gapType?: "direct_missing" | "phrase_gap" | "implied_recommendation";
            }[];
        }[];
        keywords: {
            text: string;
            category: string;
            startIndex: number;
            length: number;
            canonicalId: string;
        }[];
    }>;
}
export {};
