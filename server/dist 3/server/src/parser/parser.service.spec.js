"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const parser_service_1 = require("./parser.service");
const bullets_service_1 = require("../bullets/bullets.service");
const prisma_service_1 = require("../prisma/prisma.service");
const parser_engine_service_1 = require("./parser-engine.service");
const types_1 = require("./types");
const mockBulletsService = {
    findAll: jest.fn(),
};
const mockPrismaService = {};
describe('ParserService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                parser_service_1.ParserService,
                parser_engine_service_1.ParserEngineService,
                { provide: bullets_service_1.BulletsService, useValue: mockBulletsService },
                { provide: prisma_service_1.PrismaService, useValue: mockPrismaService },
            ],
        }).compile();
        service = module.get(parser_service_1.ParserService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('analyzeJobDescription for suggestions', () => {
        const library = { bullets: [] };
        it('should score a skill-list keyword as matched (not generate EXISTING_SKILL suggestion)', () => {
            const jobDescription = 'We need a developer with experience in TypeScript and GraphQL. Strong GraphQL skills required.';
            const userProfile = {
                skills: [{ name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED }],
                workHistories: [],
                projects: [],
                education: [],
                training: [],
            };
            const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
            const tsMatched = analysis.matched.find(m => m.canonicalId === 'TypeScript');
            expect(tsMatched).toBeDefined();
            const tsSuggestion = analysis.suggestions.find(s => s.keyword === 'TypeScript' && s.category === types_1.SuggestionCategory.EXISTING_SKILL);
            expect(tsSuggestion).toBeUndefined();
            const gqlSuggestion = analysis.suggestions.find(s => s.keyword === 'GraphQL');
            expect(gqlSuggestion).toBeDefined();
            expect(gqlSuggestion.category).toBe(types_1.SuggestionCategory.CONTENT_GAP);
        });
        it('should continue to generate CONTENT_GAP for priority keywords not in profile', () => {
            const jobDescription = 'We need a developer with experience in Java. Strong Java skills required.';
            const userProfile = {
                skills: [],
                workHistories: [],
                projects: [],
                education: [],
                training: [],
            };
            const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
            const suggestions = analysis.suggestions;
            const javaSuggestion = suggestions.find(s => s.keyword === 'Java');
            expect(javaSuggestion).toBeDefined();
            expect(javaSuggestion.category).toBe(types_1.SuggestionCategory.CONTENT_GAP);
        });
        describe('Edge cases for EXISTING_SKILL suggestions', () => {
            it('should not generate EXISTING_SKILL suggestions for empty skills array', () => {
                const jobDescription = 'We need a developer with experience in TypeScript and Java. Strong TypeScript and Java skills required.';
                const userProfile = {
                    skills: [],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                const suggestions = analysis.suggestions;
                const existingSkillSuggestions = suggestions.filter(s => s.category === types_1.SuggestionCategory.EXISTING_SKILL);
                expect(existingSkillSuggestions).toHaveLength(0);
                const tsSuggestion = suggestions.find(s => s.keyword === 'TypeScript');
                expect(tsSuggestion?.category).toBe(types_1.SuggestionCategory.CONTENT_GAP);
                const javaSuggestion = suggestions.find(s => s.keyword === 'Java');
                expect(javaSuggestion?.category).toBe(types_1.SuggestionCategory.CONTENT_GAP);
            });
            it('should match profile skills case-insensitively and score them as matched', () => {
                const jobDescription = 'We need a developer with experience in typescript and python. Strong skills required.';
                const userProfile = {
                    skills: [
                        { name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED },
                        { name: 'Python', proficiency: types_1.Proficiency.INTERMEDIATE },
                    ],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                const tsMatched = analysis.matched.find(m => m.canonicalId.toLowerCase() === 'typescript');
                expect(tsMatched).toBeDefined();
                const pythonMatched = analysis.matched.find(m => m.canonicalId.toLowerCase() === 'python');
                expect(pythonMatched).toBeDefined();
            });
            it('should score all matching profile skills as matched', () => {
                const jobDescription = 'We need a developer with experience in TypeScript, Python, React and Node.js. Strong skills required.';
                const userProfile = {
                    skills: [
                        { name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED },
                        { name: 'Python', proficiency: types_1.Proficiency.INTERMEDIATE },
                        { name: 'React', proficiency: types_1.Proficiency.ADVANCED },
                        { name: 'Node.js', proficiency: types_1.Proficiency.INTERMEDIATE },
                    ],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                expect(analysis.matched).toHaveLength(4);
                const unexpectedMissing = analysis.missing
                    .filter(m => m.gapType !== 'implied_recommendation')
                    .filter(m => !['JavaScript'].includes(m.canonicalId));
                expect(unexpectedMissing).toHaveLength(0);
            });
            it('should score profile skills as matched and generate CONTENT_GAP for missing priority keywords', () => {
                const jobDescription = 'We need a developer with experience in TypeScript, Python, AWS and Docker. Strong TypeScript, Python, AWS and Docker skills required.';
                const userProfile = {
                    skills: [
                        { name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED },
                        { name: 'Python', proficiency: types_1.Proficiency.INTERMEDIATE },
                    ],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                expect(analysis.matched.some(m => m.canonicalId.toLowerCase() === 'typescript')).toBe(true);
                expect(analysis.matched.some(m => m.canonicalId.toLowerCase() === 'python')).toBe(true);
                const contentGapSuggestions = analysis.suggestions.filter(s => s.category === types_1.SuggestionCategory.CONTENT_GAP);
                expect(contentGapSuggestions.some(s => s.keyword.toLowerCase() === 'aws')).toBe(true);
                expect(contentGapSuggestions.some(s => s.keyword.toLowerCase() === 'docker')).toBe(true);
            });
            it('should score a priority keyword that exists in profile as matched (not CONTENT_GAP)', () => {
                const jobDescription = 'We need a developer with strong GraphQL skills. GraphQL experience required.';
                const userProfile = {
                    skills: [
                        { name: 'GraphQL', proficiency: types_1.Proficiency.ADVANCED },
                    ],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                const graphqlMatched = analysis.matched.find(m => m.canonicalId.toLowerCase() === 'graphql');
                expect(graphqlMatched).toBeDefined();
                expect(graphqlMatched?.isPriority).toBe(true);
                const contentGapGql = analysis.suggestions.find(s => s.keyword.toLowerCase() === 'graphql' && s.category === types_1.SuggestionCategory.CONTENT_GAP);
                expect(contentGapGql).toBeUndefined();
            });
        });
        describe('skill-list matched item properties', () => {
            it('should include skill provenance on matched item', () => {
                const jobDescription = 'We need a developer with experience in TypeScript.';
                const userProfile = {
                    skills: [{ name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED }],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                const matched = analysis.matched.find(m => m.canonicalId === 'TypeScript');
                expect(matched).toBeDefined();
                expect(matched?.provenance.some(p => p.source === 'Skill')).toBe(true);
            });
            it('should produce a positive score for a skill-list match', () => {
                const jobDescription = 'We need a developer with experience in TypeScript.';
                const userProfile = {
                    skills: [{ name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED }],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                const matched = analysis.matched.find(m => m.canonicalId === 'TypeScript');
                expect(matched?.score).toBeGreaterThan(0);
                expect(analysis.score).toBeGreaterThan(0);
            });
            it('should have unique IDs for all suggestions', () => {
                const jobDescription = 'We need a developer with experience in TypeScript, Python, React and Java. Strong Java skills required.';
                const userProfile = {
                    skills: [
                        { name: 'TypeScript', proficiency: types_1.Proficiency.ADVANCED },
                        { name: 'Python', proficiency: types_1.Proficiency.INTERMEDIATE },
                        { name: 'React', proficiency: types_1.Proficiency.ADVANCED },
                    ],
                    workHistories: [],
                    projects: [],
                    education: [],
                    training: [],
                };
                const analysis = service.analyzeJobDescription(jobDescription, userProfile, library);
                const ids = analysis.suggestions.map(s => s.id);
                const uniqueIds = new Set(ids);
                expect(uniqueIds.size).toBe(ids.length);
            });
        });
    });
    describe('analysis transparency groups', () => {
        it('separates direct missing gaps from advisory implied recommendations', () => {
            const analysis = service.analyzeJobDescription('Need React and GraphQL experience.', {
                skills: [],
                workHistories: [],
                projects: [],
                education: [],
                training: [],
            }, { bullets: [] });
            const missingGroup = analysis.breakdown.find((group) => group.id === 'missing');
            const advisoryGroup = analysis.breakdown.find((group) => group.id === 'advisory');
            expect(missingGroup).toBeDefined();
            expect(advisoryGroup).toBeDefined();
            expect(missingGroup?.items.some((item) => item.gapType === 'direct_missing')).toBe(true);
            expect(advisoryGroup?.items.every((item) => item.gapType === 'implied_recommendation')).toBe(true);
            expect(advisoryGroup?.items.every((item) => item.scoreContribution === 0)).toBe(true);
        });
        it('includes implied rationale with triggering source term', () => {
            const analysis = service.analyzeJobDescription('Need React experience.', {
                skills: [],
                workHistories: [],
                projects: [],
                education: [],
                training: [],
            });
            const advisoryGroup = analysis.breakdown.find((group) => group.id === 'advisory');
            const implied = advisoryGroup?.items.find((item) => item.gapType === 'implied_recommendation');
            expect(implied).toBeDefined();
            expect(implied?.rationale).toContain('React');
            expect(implied?.scoreFactors[0]?.weight).toBe(0);
        });
    });
});
//# sourceMappingURL=parser.service.spec.js.map