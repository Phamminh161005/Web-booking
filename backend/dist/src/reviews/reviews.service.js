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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const hasBooked = await this.prisma.bookingTour.findFirst({
            where: {
                userId,
                tourId: dto.tourId,
                status: 'CONFIRMED',
            },
            include: {
                tour: true,
            },
        });
        if (!hasBooked) {
            throw new common_1.BadRequestException('Bạn chưa đặt hoặc chưa được xác nhận tour này!');
        }
        if (hasBooked.tour.startDate > new Date()) {
            throw new common_1.BadRequestException('Chỉ có thể đánh giá sau khi tour kết thúc!');
        }
        const existingReview = await this.prisma.reviewTour.findFirst({
            where: {
                userId,
                tourId: dto.tourId,
            },
        });
        if (existingReview) {
            throw new common_1.BadRequestException('Bạn đã đánh giá tour này rồi!');
        }
        return this.prisma.reviewTour.create({
            data: {
                userId,
                tourId: dto.tourId,
                rating: dto.rating,
                comment: dto.comment,
            },
            include: {
                user: {
                    select: {
                        fullName: true,
                        avatar: true,
                    },
                },
            },
        });
    }
    async findAllByTour(tourId) {
        return this.prisma.reviewTour.findMany({
            where: { tourId },
            include: {
                user: {
                    select: {
                        fullName: true,
                        avatar: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map