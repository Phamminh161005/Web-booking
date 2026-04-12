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
exports.BookingController = void 0;
const common_1 = require("@nestjs/common");
const booking_service_1 = require("./booking.service");
const create_booking_dto_1 = require("./dto/create-booking.dto");
const update_booking_dto_1 = require("./dto/update-booking.dto");
const swagger_1 = require("@nestjs/swagger");
const passport_1 = require("@nestjs/passport");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let BookingController = class BookingController {
    bookingService;
    constructor(bookingService) {
        this.bookingService = bookingService;
    }
    create(req, dto) {
        return this.bookingService.create(req.user.id, dto);
    }
    findMyBookings(req) {
        return this.bookingService.findAll(req.user.id);
    }
    findAllForStaff(req, status) {
        return this.bookingService.findAllForStaff(req.user.id, req.user.role, { status });
    }
    updateStatus(req, id, body) {
        return this.bookingService.updateStatus(id, body.status, req.user.id, req.user.role);
    }
    findOne(req, id) {
        return this.bookingService.findOne(id, req.user.id, req.user.role);
    }
    update(req, id, dto) {
        return this.bookingService.update(id, req.user.id, req.user.role, dto);
    }
    remove(req, id) {
        return this.bookingService.remove(id, req.user.id, req.user.role);
    }
};
exports.BookingController = BookingController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo đơn đặt tour' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_booking_dto_1.CreateBookingDto]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lịch sử booking của tôi',
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "findMyBookings", null);
__decorate([
    (0, common_1.Get)('staff/all'),
    (0, roles_decorator_1.Roles)('ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({
        summary: 'Danh sách booking (Admin: tất cả; Agent: tour của mình)',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "findAllForStaff", null);
__decorate([
    (0, common_1.Put)('staff/status/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({
        summary: 'Duyệt hoặc từ chối booking (Admin & Agent)',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({
        summary: 'Xem chi tiết booking',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({
        summary: 'Sửa booking',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, update_booking_dto_1.UpdateBookingDto]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    (0, swagger_1.ApiOperation)({
        summary: 'Hủy booking',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BookingController.prototype, "remove", null);
exports.BookingController = BookingController = __decorate([
    (0, swagger_1.ApiTags)('Booking (Hệ thống Đặt Tour)'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    (0, common_1.Controller)('booking'),
    __metadata("design:paramtypes", [booking_service_1.BookingService])
], BookingController);
//# sourceMappingURL=booking.controller.js.map