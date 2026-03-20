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
var OllamaResumeWriterService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OllamaResumeWriterService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const resume_ai_prompt_1 = require("./resume-ai.prompt");
let OllamaResumeWriterService = OllamaResumeWriterService_1 = class OllamaResumeWriterService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(OllamaResumeWriterService_1.name);
    }
    onModuleInit() {
        this.config = {
            baseUrl: this.configService.get('OLLAMA_BASE_URL', 'http://localhost:11434'),
            model: this.configService.get('OLLAMA_MODEL', 'llama3'),
            timeout: this.configService.get('OLLAMA_TIMEOUT', 30000),
        };
        this.logger.log(`Ollama service initialized with model: ${this.config.model}`);
    }
    async rewriteBullet(request) {
        const prompt = (0, resume_ai_prompt_1.buildOllamaPrompt)(request, this.config.model);
        try {
            const response = await this.callOllama(prompt);
            const parsed = this.parseResponse(response, request.bulletId);
            return { success: true, data: parsed };
        }
        catch (error) {
            const serviceError = this.normalizeError(error);
            this.logger.error(`Bullet rewrite failed: ${serviceError.type}`, serviceError.message);
            return { success: false, error: serviceError };
        }
    }
    async callOllama(prompt) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);
        try {
            const response = await fetch(`${this.config.baseUrl}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(prompt),
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
            }
            return await response.json();
        }
        catch (error) {
            clearTimeout(timeoutId);
            if (error instanceof Error) {
                if (error.name === 'AbortError') {
                    throw new Error('Request timeout');
                }
                throw error;
            }
            throw new Error('Unknown error during fetch');
        }
    }
    parseResponse(response, bulletId) {
        if (!response || typeof response !== 'object') {
            throw new Error('Invalid response structure');
        }
        const responseObj = response;
        const content = responseObj.message?.content;
        if (!content) {
            throw new Error('Missing message content in response');
        }
        try {
            const parsed = JSON.parse(content);
            return this.validateResponse(parsed, bulletId);
        }
        catch {
            throw new Error(`Invalid JSON in response: ${content.substring(0, 200)}`);
        }
    }
    validateResponse(parsed, bulletId) {
        if (!parsed || typeof parsed !== 'object') {
            throw new Error('Response is not an object');
        }
        const obj = parsed;
        const variant = obj.variant;
        if (variant === 'rewrite') {
            const rewrite = {
                variant: 'rewrite',
                bulletId: obj.bulletId || bulletId,
                rewrittenText: obj.rewrittenText || '',
                improvements: Array.isArray(obj.improvements) ? obj.improvements : [],
                confidence: obj.confidence || 'medium',
            };
            if (!rewrite.rewrittenText) {
                throw new Error('Missing rewrittenText in rewrite response');
            }
            return rewrite;
        }
        if (variant === 'needs_more_detail') {
            const needsMore = {
                variant: 'needs_more_detail',
                bulletId: obj.bulletId || bulletId,
                message: obj.message || 'More detail needed to improve this bullet.',
                missingDetails: Array.isArray(obj.missingDetails)
                    ? obj.missingDetails
                    : [],
                confidence: 'low',
            };
            return needsMore;
        }
        throw new Error(`Unknown response variant: ${variant}`);
    }
    normalizeError(error) {
        if (error instanceof Error) {
            const message = error.message;
            if (message.includes('timeout') || message.includes('AbortError')) {
                return { type: 'timeout', message };
            }
            if (message.includes('fetch') || message.includes('network') || message.includes('ECONNREFUSED')) {
                return { type: 'network', message };
            }
            if (message.includes('Invalid JSON')) {
                return { type: 'invalid_json', message, rawResponse: message };
            }
            return { type: 'schema_mismatch', message };
        }
        return { type: 'network', message: 'Unknown error occurred' };
    }
};
exports.OllamaResumeWriterService = OllamaResumeWriterService;
exports.OllamaResumeWriterService = OllamaResumeWriterService = OllamaResumeWriterService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], OllamaResumeWriterService);
//# sourceMappingURL=ollama-resume-writer.service.js.map