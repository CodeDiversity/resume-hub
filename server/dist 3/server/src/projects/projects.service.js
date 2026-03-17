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
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProjectsService = class ProjectsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createDto) {
        const project = await this.prisma.project.create({
            data: {
                name: createDto.name,
                description: createDto.description,
                startDate: new Date(createDto.startDate),
                endDate: createDto.endDate ? new Date(createDto.endDate) : null,
                url: createDto.url,
                highlights: createDto.highlights || [],
                userId,
            },
        });
        return project;
    }
    async findAll(userId) {
        return this.prisma.project.findMany({
            where: { userId },
            orderBy: {
                startDate: 'desc',
            },
        });
    }
    async findOne(id, userId) {
        const project = await this.prisma.project.findFirst({
            where: {
                id,
                userId,
            },
        });
        return project;
    }
    async update(id, userId, updateDto) {
        const existing = await this.prisma.project.findFirst({
            where: { id, userId },
        });
        if (!existing) {
            return null;
        }
        const updated = await this.prisma.project.update({
            where: { id, userId },
            data: {
                ...(updateDto.name && { name: updateDto.name }),
                ...(updateDto.description !== undefined && { description: updateDto.description }),
                ...(updateDto.startDate && { startDate: new Date(updateDto.startDate) }),
                ...(updateDto.endDate !== undefined && {
                    endDate: updateDto.endDate ? new Date(updateDto.endDate) : null,
                }),
                ...(updateDto.url !== undefined && { url: updateDto.url }),
                ...(updateDto.highlights !== undefined && { highlights: updateDto.highlights }),
            },
        });
        return updated;
    }
    async remove(id, userId) {
        const project = await this.prisma.project.findFirst({
            where: { id, userId },
        });
        if (!project) {
            return null;
        }
        await this.prisma.project.delete({
            where: { id, userId },
        });
        return project;
    }
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map