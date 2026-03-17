"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParserController = void 0;
const common_1 = require("@nestjs/common");
const nestjs_zod_1 = require("nestjs-zod");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const ai_enabled_guard_1 = require("../common/guards/ai-enabled.guard");
const class_validator_1 = require("class-validator");
const job_analysis_orchestrator_service_1 = require("../analysis/job-analysis-orchestrator.service");
const parser_service_1 = require("./parser.service");
class AnalyzeJobDescriptionDto {
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], AnalyzeJobDescriptionDto.prototype, "jobId", void 0);
let ParserController = class ParserController {
    constructor(jobAnalysisOrchestratorService, parserService) {
        this.jobAnalysisOrchestratorService = jobAnalysisOrchestratorService;
        this.parserService = parserService;
    }
    async extractJob(body) {
        const { text } = body;
        return this.parserService.extractJobFields(text);
    }
    async analyzeJobDescription(req, body) {
        const { jobId } = body;
        const userId = req.user.id;
        const analysis = await this.jobAnalysisOrchestratorService.analyzeSavedJobDescription(jobId, userId);
        return analysis;
    }
};
exports.ParserController = ParserController;
__decorate([
    (0, common_1.UsePipes)(nestjs_zod_1.ZodValidationPipe),
    (0, common_1.Post)('extract-job'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ParserController.prototype, "extractJob", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, ai_enabled_guard_1.AiEnabledGuard),
    (0, common_1.Post)('analyze'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, AnalyzeJobDescriptionDto]),
    __metadata("design:returntype", Promise)
], ParserController.prototype, "analyzeJobDescription", null);
exports.ParserController = ParserController = __decorate([
    (0, common_1.Controller)('parser'),
    __metadata("design:paramtypes", [job_analysis_orchestrator_service_1.JobAnalysisOrchestratorService,
        parser_service_1.ParserService])
], ParserController);
//# sourceMappingURL=parser.controller.js.map