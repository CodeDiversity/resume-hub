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
var InterviewsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InterviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InterviewsService = InterviewsService_1 = class InterviewsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(InterviewsService_1.name);
    }
    async create(applicationId, userId, dto) {
        const application = await this.prisma.application.findFirst({
            where: { id: applicationId, userId },
        });
        if (!application) {
            throw new common_1.BadRequestException('Application not found or does not belong to user');
        }
        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const maxRound = await tx.interview.aggregate({
                    where: { applicationId },
                    _max: { roundNumber: true },
                });
                const nextRound = (maxRound._max.roundNumber ?? 0) + 1;
                const scheduledDate = new Date(dto.scheduledDate);
                return await tx.interview.create({
                    data: {
                        applicationId,
                        type: dto.type,
                        interviewer: dto.interviewer,
                        interviewerEmail: dto.interviewerEmail,
                        scheduledDate,
                        roundNumber: nextRound,
                        outcome: dto.outcome,
                        notes: dto.notes,
                    },
                    include: {
                        application: {
                            include: { job: true },
                        },
                    },
                });
            });
            return result;
        }
        catch (error) {
            this.logger.error(`Failed to create interview: ${error.message}`, error.stack);
            throw new common_1.InternalServerErrorException(`Failed to create interview: ${error.message}`);
        }
    }
    async findAllByApplication(applicationId, userId) {
        const application = await this.prisma.application.findFirst({
            where: { id: applicationId, userId },
        });
        if (!application) {
            throw new common_1.NotFoundException('Application not found or does not belong to user');
        }
        return this.prisma.interview.findMany({
            where: {
                applicationId,
                deletedAt: null,
            },
            orderBy: {
                scheduledDate: 'desc',
            },
        });
    }
    async findOne(id, applicationId, userId) {
        const application = await this.prisma.application.findFirst({
            where: { id: applicationId, userId },
        });
        if (!application) {
            throw new common_1.NotFoundException('Application not found or does not belong to user');
        }
        const interview = await this.prisma.interview.findFirst({
            where: {
                id,
                applicationId,
                deletedAt: null,
            },
        });
        if (!interview) {
            throw new common_1.NotFoundException(`Interview with ID ${id} not found`);
        }
        return interview;
    }
    async update(id, applicationId, userId, dto) {
        await this.findOne(id, applicationId, userId);
        try {
            const updateData = { ...dto };
            if (updateData.scheduledDate) {
                updateData.scheduledDate = new Date(updateData.scheduledDate);
            }
            return await this.prisma.interview.update({
                where: { id },
                data: updateData,
            });
        }
        catch (error) {
            this.logger.error(`Failed to update interview: ${error.message}`, error.stack);
            throw new common_1.InternalServerErrorException(`Failed to update interview: ${error.message}`);
        }
    }
    async remove(id, applicationId, userId) {
        await this.findOne(id, applicationId, userId);
        return this.prisma.interview.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async cascadeDelete(applicationId) {
        return this.prisma.interview.deleteMany({
            where: { applicationId },
        });
    }
    async findAllForUser(userId) {
        const userApplications = await this.prisma.application.findMany({
            where: {
                userId,
            },
            select: { id: true },
        });
        const applicationIds = userApplications.map((app) => app.id);
        return this.prisma.interview.findMany({
            where: {
                applicationId: { in: applicationIds },
                deletedAt: null,
            },
            select: {
                id: true,
                applicationId: true,
                roundNumber: true,
                type: true,
                interviewer: true,
                interviewerEmail: true,
                scheduledDate: true,
                outcome: true,
                notes: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: {
                scheduledDate: 'desc',
            },
        });
    }
};
exports.InterviewsService = InterviewsService;
exports.InterviewsService = InterviewsService = InterviewsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InterviewsService);
//# sourceMappingURL=interviews.service.js.map