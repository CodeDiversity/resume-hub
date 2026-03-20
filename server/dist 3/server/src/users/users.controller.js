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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("./users.service");
const data_export_service_1 = require("./data-export.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const update_profile_dto_1 = require("./dto/update-profile.dto");
const update_email_dto_1 = require("./dto/update-email.dto");
const update_password_dto_1 = require("./dto/update-password.dto");
const delete_user_dto_1 = require("./dto/delete-user.dto");
let UsersController = class UsersController {
    constructor(usersService, dataExportService) {
        this.usersService = usersService;
        this.dataExportService = dataExportService;
    }
    async me(req) {
        return this.usersService.findMyProfile(req.user.id);
    }
    async exportMyData(req, res) {
        const data = await this.dataExportService.exportUserData(req.user.id);
        const buffer = Buffer.from(JSON.stringify(data, null, 2));
        const timestamp = new Date().toISOString().split('T')[0];
        res.set({
            'Content-Type': 'application/json',
            'Content-Disposition': `attachment; filename="resume-hub-data-${timestamp}.json"`,
        });
        return new common_1.StreamableFile(buffer);
    }
    async updateMe(req, dto) {
        return this.usersService.updateMyProfile(req.user.id, dto);
    }
    async updateEmail(req, dto) {
        return this.usersService.updateEmail(req.user.id, dto);
    }
    async updatePassword(req, dto) {
        return this.usersService.updatePassword(req.user.id, dto);
    }
    async deleteAccount(req, dto) {
        return this.usersService.deleteAccount(req.user.id, dto);
    }
    async findOne(id, req) {
        if (req.user.id !== id) {
            throw new common_1.ForbiddenException('Unauthorized access to user data');
        }
        return this.usersService.findById(id);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('me/export'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "exportMyData", null);
__decorate([
    (0, common_1.Patch)('me'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_profile_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateMe", null);
__decorate([
    (0, common_1.Patch)('me/email'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_email_dto_1.UpdateEmailDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateEmail", null);
__decorate([
    (0, common_1.Patch)('me/password'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_password_dto_1.UpdatePasswordDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updatePassword", null);
__decorate([
    (0, common_1.Delete)('me'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, delete_user_dto_1.DeleteUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deleteAccount", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
exports.UsersController = UsersController = __decorate([
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        data_export_service_1.DataExportService])
], UsersController);
//# sourceMappingURL=users.controller.js.map