"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const config_1 = require("@nestjs/config");
const parser_controller_1 = require("./parser.controller");
const job_analysis_orchestrator_service_1 = require("../analysis/job-analysis-orchestrator.service");
const parser_service_1 = require("./parser.service");
const analysis_schema_1 = require("../../../shared/src/analysis.schema");
describe('ParserController', () => {
    let controller;
    let jobAnalysisOrchestratorService;
    let parserService;
    beforeEach(async () => {
        jobAnalysisOrchestratorService = {
            analyzeSavedJobDescription: jest.fn(),
        };
        parserService = {
            extractJobFields: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            controllers: [parser_controller_1.ParserController],
            providers: [
                {
                    provide: job_analysis_orchestrator_service_1.JobAnalysisOrchestratorService,
                    useValue: jobAnalysisOrchestratorService,
                },
                {
                    provide: parser_service_1.ParserService,
                    useValue: parserService,
                },
                {
                    provide: config_1.ConfigService,
                    useValue: { get: jest.fn().mockReturnValue('true') },
                },
            ],
        }).compile();
        controller = module.get(parser_controller_1.ParserController);
    });
    it('delegates /parser/analyze using saved job id and authenticated user id', async () => {
        const analysis = {
            score: 82,
            summary: 'Strong match',
            matched: [
                {
                    canonicalId: 'React',
                    score: 1,
                    isPriority: true,
                    category: 'TECHNICAL',
                    provenance: [{ source: 'Skill', detail: 'React' }],
                },
            ],
            missing: [
                {
                    canonicalId: 'GraphQL',
                    isPriority: false,
                    category: 'TECHNICAL',
                },
            ],
            suggestions: [
                {
                    id: 's-1',
                    keyword: 'GraphQL',
                    category: 'CONTENT_GAP',
                    action: 'CREATE_CONTENT',
                    title: 'Add GraphQL evidence',
                    description: 'Describe GraphQL project impact.',
                    metadata: {},
                },
            ],
            breakdown: [],
            keywords: [],
        };
        jobAnalysisOrchestratorService.analyzeSavedJobDescription.mockResolvedValue(analysis);
        const req = { user: { id: 'user-123' } };
        const result = await controller.analyzeJobDescription(req, { jobId: 'job-456' });
        expect(result).toEqual(analysis);
        expect(analysis_schema_1.JobAnalysisSchema.parse(result)).toEqual(analysis);
        expect(jobAnalysisOrchestratorService.analyzeSavedJobDescription).toHaveBeenCalledWith('job-456', 'user-123');
    });
});
//# sourceMappingURL=parser.controller.spec.js.map