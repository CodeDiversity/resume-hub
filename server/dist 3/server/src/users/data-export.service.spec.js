"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const data_export_service_1 = require("./data-export.service");
const prisma_service_1 = require("../prisma/prisma.service");
const common_1 = require("@nestjs/common");
describe('DataExportService', () => {
    let service;
    let prisma;
    const mockPrismaService = {
        user: {
            findUnique: jest.fn(),
        },
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                data_export_service_1.DataExportService,
                {
                    provide: prisma_service_1.PrismaService,
                    useValue: mockPrismaService,
                },
            ],
        }).compile();
        service = module.get(data_export_service_1.DataExportService);
        prisma = module.get(prisma_service_1.PrismaService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('exportUserData', () => {
        it('should throw NotFoundException if user is not found', async () => {
            prisma.user.findUnique.mockResolvedValue(null);
            await expect(service.exportUserData('nonexistent')).rejects.toThrow(common_1.NotFoundException);
        });
        it('should aggregate and strip metadata from user data', async () => {
            const mockUserData = {
                id: 'user-1',
                email: 'test@example.com',
                fullName: 'Test User',
                password: 'hashedpassword',
                createdAt: new Date(),
                updatedAt: new Date(),
                bullets: [
                    {
                        id: 'bullet-1',
                        text: 'Bullet 1',
                        userId: 'user-1',
                        tags: [{ id: 'tag-1', name: 'Tag 1', bulletId: 'bullet-1' }],
                    },
                ],
                jobs: [],
                applications: [],
                resumes: [],
                workHistories: [],
                projects: [],
                skills: [],
                education: [],
                training: [],
            };
            prisma.user.findUnique.mockResolvedValue(mockUserData);
            const result = await service.exportUserData('user-1');
            expect(result).toHaveProperty('profile');
            expect(result.profile.email).toBe('test@example.com');
            expect(result.profile.fullName).toBe('Test User');
            expect(result).toHaveProperty('bullets');
            expect(result.bullets).toHaveLength(1);
            expect(result.profile).not.toHaveProperty('id');
            expect(result.profile).not.toHaveProperty('password');
            expect(result.bullets[0]).not.toHaveProperty('id');
            expect(result.bullets[0]).not.toHaveProperty('userId');
            expect(result.bullets[0].tags[0]).not.toHaveProperty('id');
            expect(result.bullets[0].tags[0]).not.toHaveProperty('bulletId');
        });
    });
});
//# sourceMappingURL=data-export.service.spec.js.map