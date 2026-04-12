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
exports.BookingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let BookingService = class BookingService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        if (dto.guestCount <= 0) {
            throw new common_1.BadRequestException('Số lượng khách phải lớn hơn 0');
        }
        if (new Date(dto.tripDate) < new Date()) {
            throw new common_1.BadRequestException('Không thể đặt tour trong quá khứ');
        }
        const tour = await this.prisma.tour.findFirst({
            where: {
                id: dto.tourId,
                status: client_1.TourStatus.OPEN,
            },
        });
        if (!tour) {
            throw new common_1.NotFoundException('Tour không tồn tại hoặc đã đóng');
        }
        const booked = await this.prisma.bookingTour.aggregate({
            where: {
                tourId: dto.tourId,
                status: client_1.BookingStatus.CONFIRMED,
            },
            _sum: { guestCount: true },
        });
        const usedSlot = booked._sum.guestCount || 0;
        if (usedSlot + dto.guestCount > (tour.slot ?? 0)) {
            throw new common_1.BadRequestException('Tour đã hết chỗ');
        }
        const totalPrice = tour.price * dto.guestCount;
        const earnedPoints = Math.floor(totalPrice / 100000);
        return this.prisma.$transaction(async (tx) => {
            const booking = await tx.bookingTour.create({
                data: {
                    userId,
                    tourId: dto.tourId,
                    tripDate: new Date(dto.tripDate),
                    guestCount: dto.guestCount,
                    totalPrice,
                    status: client_1.BookingStatus.PENDING,
                },
                include: {
                    tour: true,
                    user: true,
                },
            });
            await tx.user.update({
                where: { id: userId },
                data: {
                    point: { increment: earnedPoints },
                },
            });
            return booking;
        });
    }
    async findAll(userId) {
        return this.prisma.bookingTour.findMany({
            where: { userId },
            include: {
                tour: true,
            },
            orderBy: {
                bookingDate: 'desc',
            },
        });
    }
    async findOne(id, userId, role) {
        const booking = await this.prisma.bookingTour.findUnique({
            where: { id },
            include: {
                tour: true,
                user: true,
            },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Không tìm thấy booking');
        }
        if (role === client_1.Role.USER && booking.userId !== userId) {
            throw new common_1.ForbiddenException('Không có quyền xem booking này');
        }
        if (role === client_1.Role.AGENT && booking.tour.agentId !== userId) {
            throw new common_1.ForbiddenException('Không có quyền xem booking này');
        }
        return booking;
    }
    async update(id, userId, role, dto) {
        const booking = await this.prisma.bookingTour.findUnique({
            where: { id },
            include: { tour: true },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Không tìm thấy booking');
        }
        if (role === client_1.Role.USER && booking.userId !== userId) {
            throw new common_1.ForbiddenException('Không có quyền sửa booking này');
        }
        if (booking.status !== client_1.BookingStatus.PENDING) {
            throw new common_1.BadRequestException('Chỉ sửa được booking PENDING');
        }
        let newTotalPrice = booking.totalPrice;
        let newGuestCount = booking.guestCount;
        if (dto.guestCount) {
            if (dto.guestCount <= 0) {
                throw new common_1.BadRequestException('Số khách phải lớn hơn 0');
            }
            const booked = await this.prisma.bookingTour.aggregate({
                where: {
                    tourId: booking.tourId,
                    status: client_1.BookingStatus.CONFIRMED,
                },
                _sum: { guestCount: true },
            });
            const usedSlot = booked._sum.guestCount || 0;
            if (usedSlot + dto.guestCount > (booking.tour.slot ?? 0)) {
                throw new common_1.BadRequestException('Tour đã hết chỗ');
            }
            newGuestCount = dto.guestCount;
            newTotalPrice = booking.tour.price * dto.guestCount;
        }
        return this.prisma.bookingTour.update({
            where: { id },
            data: {
                tripDate: dto.tripDate ? new Date(dto.tripDate) : booking.tripDate,
                guestCount: newGuestCount,
                totalPrice: newTotalPrice,
            },
        });
    }
    async remove(id, userId, role) {
        const booking = await this.prisma.bookingTour.findUnique({
            where: { id },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Không tìm thấy booking');
        }
        if (role === client_1.Role.USER && booking.userId !== userId) {
            throw new common_1.ForbiddenException('Không có quyền hủy booking này');
        }
        if (booking.status !== client_1.BookingStatus.PENDING) {
            throw new common_1.BadRequestException('Không thể hủy booking đã xác nhận');
        }
        const points = Math.floor(booking.totalPrice / 100000);
        return this.prisma.$transaction(async (tx) => {
            await tx.bookingTour.delete({
                where: { id },
            });
            await tx.user.update({
                where: { id: booking.userId },
                data: {
                    point: { decrement: points },
                },
            });
            return {
                message: 'Đã hủy booking thành công',
            };
        });
    }
    async findAllForStaff(userId, role, query) {
        const statusFilter = query?.status === 'PENDING' ||
            query?.status === 'CONFIRMED' ||
            query?.status === 'CANCELLED'
            ? { status: query.status }
            : {};
        const staffInclude = {
            tour: { include: { destination: true } },
            user: true,
        };
        if (role === client_1.Role.ADMIN) {
            return this.prisma.bookingTour.findMany({
                where: { ...statusFilter },
                include: staffInclude,
                orderBy: {
                    bookingDate: 'desc',
                },
            });
        }
        if (role === client_1.Role.AGENT) {
            return this.prisma.bookingTour.findMany({
                where: {
                    ...statusFilter,
                    tour: {
                        agentId: userId,
                    },
                },
                include: staffInclude,
                orderBy: {
                    bookingDate: 'desc',
                },
            });
        }
        throw new common_1.ForbiddenException('Không có quyền truy cập');
    }
    async updateStatus(id, status, userId, role) {
        const booking = await this.prisma.bookingTour.findUnique({
            where: { id },
            include: {
                tour: true,
            },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Không tìm thấy booking');
        }
        if (!Object.values(client_1.BookingStatus).includes(status)) {
            throw new common_1.BadRequestException('Status không hợp lệ');
        }
        if (role === client_1.Role.AGENT && booking.tour.agentId !== userId) {
            throw new common_1.ForbiddenException('Không có quyền duyệt booking này');
        }
        return this.prisma.bookingTour.update({
            where: { id },
            data: {
                status,
            },
        });
    }
};
exports.BookingService = BookingService;
exports.BookingService = BookingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookingService);
//# sourceMappingURL=booking.service.js.map