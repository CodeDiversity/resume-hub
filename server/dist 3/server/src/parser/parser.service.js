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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParserService = void 0;
const common_1 = require("@nestjs/common");
const bullets_service_1 = require("../bullets/bullets.service");
const parser_engine_service_1 = require("./parser-engine.service");
const jsdom_1 = require("jsdom");
const window = new jsdom_1.JSDOM('').window;
const DOMPurify = require('dompurify')(window);
let ParserService = class ParserService {
    constructor(bulletsService, parserEngineService) {
        this.bulletsService = bulletsService;
        this.parserEngineService = parserEngineService;
    }
    mapProfileToKeywords(profile) {
        return this.parserEngineService.mapProfileToKeywords(profile);
    }
    extractKeywords(text) {
        return this.parserEngineService.extractKeywords(text);
    }
    extractResponsibilities(text) {
        return this.parserEngineService.extractResponsibilities(text);
    }
    async extractBulletKeywords(userId) {
        const bullets = await this.bulletsService.findAll(userId);
        const allCanonicalIds = new Set();
        for (const bullet of bullets) {
            const matches = this.parserEngineService.extractKeywords(bullet.text);
            for (const match of matches) {
                allCanonicalIds.add(match.canonicalId);
            }
        }
        return Array.from(allCanonicalIds);
    }
    analyzeJobDescription(jobDescription, profile, library) {
        return this.parserEngineService.analyzeJobDescription(jobDescription, profile, library);
    }
    extractJobFields(rawText) {
        const sanitizedText = DOMPurify.sanitize(rawText, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
        const title = this.extractTitle(sanitizedText);
        const company = this.extractCompany(sanitizedText);
        const location = this.extractLocation(sanitizedText);
        const remoteStatus = this.extractRemoteStatus(sanitizedText);
        const keywords = this.extractKeywords(sanitizedText).map(k => ({
            keyword: k.text,
            canonicalId: k.canonicalId,
            score: 1,
        }));
        return {
            title,
            company,
            location,
            remoteStatus,
            keywords,
        };
    }
    extractTitle(text) {
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        const titlePrefixMatch = text.match(/(?:job\s*title|position|role|title)[\s:]+([^\n]+)/i);
        if (titlePrefixMatch && titlePrefixMatch[1]?.trim().length >= 3) {
            return { value: titlePrefixMatch[1].trim(), confidence: 'HIGH' };
        }
        if (lines.length > 0 && lines[0].length >= 3 && lines[0].length <= 150) {
            const firstLine = lines[0];
            if (!/^(at|remote|hybrid|onsite|from|apply|salary|description|qualification)/i.test(firstLine)) {
                return { value: firstLine, confidence: 'MEDIUM' };
            }
        }
        const roleMatch = text.match(/(?:senior|junior|lead|principal|staff)?\s*(?:software\s*engineer|developer|designer|manager|analyst|architect|consultant|specialist|coordinator|director|vp|head)\b/i);
        if (roleMatch) {
            return { value: roleMatch[0], confidence: 'MEDIUM' };
        }
        return { value: '', confidence: 'LOW' };
    }
    extractCompany(text) {
        const companyPrefixMatch = text.match(/company[\s:]+([^\n]+)/i);
        if (companyPrefixMatch && companyPrefixMatch[1]?.trim().length >= 2) {
            return { value: companyPrefixMatch[1].trim(), confidence: 'HIGH' };
        }
        const atMatch = text.match(/(?:at|from|with|join)\s+([A-Z][A-Za-z0-9\s&.,]+?)(?:\s+(?:in|at|remote|hybrid|onsite|company)|,|\.|$)/i);
        if (atMatch && atMatch[1]?.trim().length >= 2) {
            const company = atMatch[1].trim();
            if (!/^(the|this|our|your|a|an|we|us|apply|remote|hybrid|onsite|team|company)/i.test(company)) {
                return { value: company, confidence: 'MEDIUM' };
            }
        }
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        if (lines.length > 1) {
            const secondLine = lines[1];
            if (secondLine.length >= 2 && secondLine.length <= 100 && /^[A-Z]/.test(secondLine)) {
                if (!/^(remote|hybrid|onsite|location|salary|description|requirement)/i.test(secondLine)) {
                    return { value: secondLine, confidence: 'MEDIUM' };
                }
            }
        }
        return { value: '', confidence: 'LOW' };
    }
    extractLocation(text) {
        const locationPrefixMatch = text.match(/location[\s:]+([^\n]+)/i);
        if (locationPrefixMatch && locationPrefixMatch[1]?.trim().length >= 2) {
            return { value: locationPrefixMatch[1].trim(), confidence: 'HIGH' };
        }
        const cityStateMatch = text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*),\s*([A-Z]{2})(?:\s+\d{5})?/);
        if (cityStateMatch) {
            return { value: `${cityStateMatch[1]}, ${cityStateMatch[2]}`, confidence: 'HIGH' };
        }
        if (/^\s*(?:fully\s+)?remote\s*$/i.test(text) || text.includes('100% remote') || text.includes('fully remote')) {
            return { value: 'Remote', confidence: 'HIGH' };
        }
        const basedInMatch = text.match(/(?:based\s+in|located\s+in|located\s+at)[\s:]+([^\n,]+)/i);
        if (basedInMatch && basedInMatch[1]?.trim().length >= 2) {
            return { value: basedInMatch[1].trim(), confidence: 'MEDIUM' };
        }
        const commonCities = /\b(San Francisco|New York|Los Angeles|Chicago|Boston|Seattle|Austin|Denver|Boulder|Portland|Atlanta|Miami|Dallas|Houston|Phoenix|Philadelphia)\b/i;
        const cityMatch = text.match(commonCities);
        if (cityMatch) {
            return { value: cityMatch[1], confidence: 'MEDIUM' };
        }
        return { value: '', confidence: 'LOW' };
    }
    extractRemoteStatus(text) {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('100% remote') || lowerText.includes('fully remote') || lowerText.includes('remote only') || lowerText.includes('can work remotely')) {
            return { value: 'REMOTE', confidence: 'HIGH' };
        }
        if (lowerText.includes('hybrid') || lowerText.includes('partially remote') || lowerText.includes('2-3 days') || lowerText.includes('3 days')) {
            return { value: 'HYBRID', confidence: 'HIGH' };
        }
        if (lowerText.includes('onsite') || lowerText.includes('on-site') || lowerText.includes('in-person') || lowerText.includes('office based') || lowerText.includes('on site')) {
            return { value: 'ONSITE', confidence: 'HIGH' };
        }
        return { value: 'ONSITE', confidence: 'LOW' };
    }
};
exports.ParserService = ParserService;
exports.ParserService = ParserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [bullets_service_1.BulletsService,
        parser_engine_service_1.ParserEngineService])
], ParserService);
//# sourceMappingURL=parser.service.js.map