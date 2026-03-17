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
exports.DataExportService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const metadata_stripper_util_1 = require("./utils/metadata-stripper.util");
let DataExportService = class DataExportService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async exportUserData(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                bullets: {
                    include: {
                        tags: true,
                    },
                },
                jobs: true,
                applications: {
                    include: {
                        job: {
                            select: {
                                company: true,
                                title: true,
                            }
                        }
                    }
                },
                resumes: true,
                workHistories: {
                    include: {
                        bullets: {
                            include: {
                                tags: true,
                            }
                        }
                    }
                },
                projects: true,
                skills: true,
                education: true,
                training: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const rawData = {
            profile: {
                email: user.email,
                fullName: user.fullName,
                phone: user.phone,
                linkedInUrl: user.linkedInUrl,
                portfolioUrl: user.portfolioUrl,
                city: user.city,
                state: user.state,
            },
            bullets: user.bullets,
            jobs: user.jobs,
            applications: user.applications,
            resumes: user.resumes,
            workHistories: user.workHistories,
            projects: user.projects,
            skills: user.skills,
            education: user.education,
            training: user.training,
        };
        return (0, metadata_stripper_util_1.stripMetadata)(rawData, [
            'id',
            'userId',
            'jobId',
            'resumeId',
            'bulletId',
            'createdAt',
            'updatedAt',
            'password',
        ]);
    }
};
exports.DataExportService = DataExportService;
exports.DataExportService = DataExportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DataExportService);
//# sourceMappingURL=data-export.service.js.map