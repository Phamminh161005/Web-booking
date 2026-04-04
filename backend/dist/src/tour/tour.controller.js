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
exports.TourController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const tour_service_1 = require("./tour.service");
const create_tour_dto_1 = require("./dto/create-tour.dto");
const update_tour_dto_1 = require("./dto/update-tour.dto");
const filter_tour_dto_1 = require("./dto/filter-tour.dto");
const multer_1 = require("multer");
const path_1 = require("path");
const passport_1 = require("@nestjs/passport");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const platform_express_1 = require("@nestjs/platform-express");
let TourController = class TourController {
    tourService;
    constructor(tourService) {
        this.tourService = tourService;
    }
    async findByDestination(id) {
        return this.tourService.findAll({ destinationId: id });
    }
    create(req, createTourDto) {
        return this.tourService.create(createTourDto, req.user);
    }
    findAll(query) {
        return this.tourService.findAll(query);
    }
    findOne(id) {
        return this.tourService.findOne(id);
    }
    remove(req, id) {
        return this.tourService.remove(id, req.user);
    }
    update(req, id, updateTourDto) {
        return this.tourService.update(id, updateTourDto, req.user);
    }
    async uploadTour(files, body, req) {
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('Vui lòng upload ít nhất 1 ảnh!');
        }
        const imageUrls = files.map((file) => `/uploads/${file.filename}`);
        const processedData = {
            ...body,
            price: body.price ? Number(body.price) : 0,
            slot: body.slot ? Number(body.slot) : 0,
            destinationId: body.destinationId
                ? Number(body.destinationId)
                : undefined,
            startDate: body.startDate ? new Date(body.startDate) : new Date(),
            itineraries: (() => {
                if (typeof body.itineraries === 'string') {
                    try {
                        return JSON.parse(body.itineraries);
                    }
                    catch {
                        return [];
                    }
                }
                return body.itineraries || [];
            })(),
            categoryIds: (() => {
                let rawIds = body.categoryIds;
                if (typeof rawIds === 'string') {
                    try {
                        const parsed = JSON.parse(rawIds);
                        rawIds = parsed;
                    }
                    catch {
                    }
                }
                const finalIds = Array.isArray(rawIds) ? rawIds : [rawIds];
                return finalIds.map((id) => Number(id)).filter((id) => !isNaN(id));
            })(),
            image: imageUrls[0],
            images: imageUrls,
        };
        try {
            return await this.tourService.create(processedData, req.user);
        }
        catch (error) {
            console.error('LỖI KHI LƯU TOUR VÀO DATABASE:', error);
            throw new common_1.BadRequestException(`Không thể tạo tour: ${error.message || 'Lỗi dữ liệu'}`);
        }
    }
};
exports.TourController = TourController;
__decorate([
    (0, common_1.Get)('destination/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách tour theo ID địa điểm' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'ID của Destination' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], TourController.prototype, "findByDestination", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo tour mới' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_tour_dto_1.CreateTourDto]),
    __metadata("design:returntype", void 0)
], TourController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách tour (filter + pagination)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [filter_tour_dto_1.FilterTourDto]),
    __metadata("design:returntype", void 0)
], TourController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Xem chi tiết tour' }),
    (0, swagger_1.ApiParam)({ name: 'id' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], TourController.prototype, "findOne", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({ summary: 'Xóa tour' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], TourController.prototype, "remove", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật tour' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, update_tour_dto_1.UpdateTourDto]),
    __metadata("design:returntype", void 0)
], TourController.prototype, "update", null);
__decorate([
    (0, common_1.Post)('upload'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN', 'AGENT'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('images', 10, {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
            },
        }),
    })),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Object, Object]),
    __metadata("design:returntype", Promise)
], TourController.prototype, "uploadTour", null);
exports.TourController = TourController = __decorate([
    (0, swagger_1.ApiTags)('Tour'),
    (0, common_1.Controller)('tours'),
    __metadata("design:paramtypes", [tour_service_1.TourService])
], TourController);
//# sourceMappingURL=tour.controller.js.map