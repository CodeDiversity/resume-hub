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
exports.TrainingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TrainingService = class TrainingService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createDto) {
        const training = await this.prisma.training.create({
            data: {
                courseName: createDto.courseName,
                provider: createDto.provider,
                startDate: new Date(createDto.startDate),
                endDate: createDto.endDate ? new Date(createDto.endDate) : null,
                credential: createDto.credential,
                description: createDto.description,
                userId,
            },
        });
        return training;
    }
    async findAll(userId) {
        return this.prisma.training.findMany({
            where: { userId },
            orderBy: {
                startDate: 'desc',
            },
        });
    }
    async findOne(id, userId) {
        const training = await this.prisma.training.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!training) {
            throw new common_1.NotFoundException(`Training entry with ID ${id} not found`);
        }
        return training;
    }
    async update(id, userId, updateDto) {
        const existing = await this.prisma.training.findFirst({
            where: { id, userId },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Training entry with ID ${id} not found`);
        }
        const updated = await this.prisma.training.update({
            where: { id, userId },
            data: {
                ...(updateDto.courseName && { courseName: updateDto.courseName }),
                ...(updateDto.provider && { provider: updateDto.provider }),
                ...(updateDto.startDate && { startDate: new Date(updateDto.startDate) }),
                ...(updateDto.endDate !== undefined && {
                    endDate: updateDto.endDate ? new Date(updateDto.endDate) : null,
                }),
                ...(updateDto.credential !== undefined && { credential: updateDto.credential }),
                ...(updateDto.description !== undefined && { description: updateDto.description }),
            },
        });
        return updated;
    }
    async remove(id, userId) {
        const training = await this.prisma.training.findFirst({
            where: { id, userId },
        });
        if (!training) {
            throw new common_1.NotFoundException(`Training entry with ID ${id} not found`);
        }
        await this.prisma.training.delete({
            where: { id, userId },
        });
        return training;
    }
};
exports.TrainingService = TrainingService;
exports.TrainingService = TrainingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TrainingService);
//# sourceMappingURL=training.service.js.map