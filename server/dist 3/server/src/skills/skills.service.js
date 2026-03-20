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
exports.SkillsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SkillsService = class SkillsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createDto) {
        const skill = await this.prisma.skill.create({
            data: {
                name: createDto.name,
                category: createDto.category,
                proficiency: createDto.proficiency || 'INTERMEDIATE',
                userId,
            },
        });
        return skill;
    }
    async findAll(userId) {
        return this.prisma.skill.findMany({
            where: { userId },
            orderBy: {
                name: 'asc',
            },
        });
    }
    async findByCategory(userId, category) {
        return this.prisma.skill.findMany({
            where: { userId, category },
            orderBy: {
                name: 'asc',
            },
        });
    }
    async findOne(id, userId) {
        const skill = await this.prisma.skill.findFirst({
            where: {
                id,
                userId,
            },
        });
        return skill;
    }
    async update(id, userId, updateDto) {
        const existing = await this.prisma.skill.findFirst({
            where: { id, userId },
        });
        if (!existing) {
            return null;
        }
        const updated = await this.prisma.skill.update({
            where: { id, userId },
            data: {
                ...(updateDto.name && { name: updateDto.name }),
                ...(updateDto.category && { category: updateDto.category }),
                ...(updateDto.proficiency !== undefined && { proficiency: updateDto.proficiency }),
            },
        });
        return updated;
    }
    async remove(id, userId) {
        const skill = await this.prisma.skill.findFirst({
            where: { id, userId },
        });
        if (!skill) {
            return null;
        }
        await this.prisma.skill.delete({
            where: { id, userId },
        });
        return skill;
    }
};
exports.SkillsService = SkillsService;
exports.SkillsService = SkillsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SkillsService);
//# sourceMappingURL=skills.service.js.map