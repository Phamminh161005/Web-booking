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
exports.TourService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TourService = class TourService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createTourDto, user) {
        const { categoryIds, images, itineraries, ...tourData } = createTourDto;
        return this.prisma.tour.create({
            data: {
                ...tourData,
                agentId: user.id,
                categories: {
                    create: categoryIds?.map((id) => ({
                        category: {
                            connect: { id },
                        },
                    })) || [],
                },
                images: {
                    create: images?.map((url) => ({ url })) || [],
                },
                itineraries: {
                    create: itineraries?.map((item) => ({
                        day: item.day,
                        title: item.title,
                        content: item.content,
                    })) || [],
                },
            },
            include: {
                destination: true,
                categories: { include: { category: true } },
                images: true,
                itineraries: true,
            },
        });
    }
    async findAll(query) {
        const page = Number(query.page) > 0 ? Number(query.page) : 1;
        const itemsPerPage = Number(query.itemsPerPage) > 0 ? Number(query.itemsPerPage) : 10;
        const skip = (page - 1) * itemsPerPage;
        const where = {};
        if (query.search) {
            where.name = {
                contains: query.search,
                mode: 'insensitive',
            };
        }
        if (query.destinationId) {
            where.destinationId = Number(query.destinationId);
        }
        if (query.categoryId) {
            where.categories = {
                some: {
                    categoryId: Number(query.categoryId),
                },
            };
        }
        if (query.minPrice || query.maxPrice) {
            where.price = {
                gte: query.minPrice ? Number(query.minPrice) : undefined,
                lte: query.maxPrice ? Number(query.maxPrice) : undefined,
            };
        }
        if (query.status) {
            where.status = query.status;
        }
        const [total, data] = await Promise.all([
            this.prisma.tour.count({ where }),
            this.prisma.tour.findMany({
                where,
                skip,
                take: itemsPerPage,
                orderBy: { createdAt: 'desc' },
                include: {
                    destination: true,
                    categories: { include: { category: true } },
                    images: true,
                    bookings: true,
                },
            }),
        ]);
        return {
            data,
            total,
            currentPage: page,
            itemsPerPage,
            lastPage: Math.ceil(total / itemsPerPage),
        };
    }
    async findOne(id) {
        const tour = await this.prisma.tour.findUnique({
            where: { id },
            include: {
                destination: true,
                categories: { include: { category: true } },
                images: true,
                itineraries: true,
                reviews: true,
            },
        });
        if (!tour) {
            throw new common_1.NotFoundException(`Không tìm thấy tour ID ${id}`);
        }
        return tour;
    }
    async remove(id, user) {
        const tour = await this.prisma.tour.findUnique({
            where: { id },
        });
        if (!tour) {
            throw new common_1.NotFoundException(`Không tìm thấy tour với ID ${id}`);
        }
        if (user.role === 'AGENT' && tour.agentId !== user.id) {
            throw new common_1.ForbiddenException('Bạn không có quyền xóa tour của người khác');
        }
        try {
            return await this.prisma.$transaction(async (tx) => {
                await tx.tourImage.deleteMany({ where: { tourId: id } });
                await tx.itinerary.deleteMany({ where: { tourId: id } });
                await tx.tourCategory.deleteMany({ where: { tourId: id } });
                return await tx.tour.delete({
                    where: { id },
                });
            });
        }
        catch (error) {
            console.error('LỖI KHI XÓA TOUR:', error);
            throw new common_1.InternalServerErrorException('Không thể xóa tour do có ràng buộc dữ liệu hoặc lỗi hệ thống.');
        }
    }
    async update(id, updateTourDto, user) {
        const tour = await this.findOne(id);
        if (user.role === 'AGENT' && tour.agentId !== user.id) {
            throw new common_1.ForbiddenException('Không có quyền sửa tour này');
        }
        const { categoryIds, images, itineraries, ...tourData } = updateTourDto;
        return this.prisma.tour.update({
            where: { id },
            data: {
                ...tourData,
                ...(categoryIds && {
                    categories: {
                        deleteMany: {},
                        create: categoryIds.map((id) => ({
                            category: {
                                connect: { id },
                            },
                        })),
                    },
                }),
                ...(images && {
                    images: {
                        deleteMany: {},
                        create: images.map((url) => ({ url })),
                    },
                }),
                ...(itineraries && {
                    itineraries: {
                        deleteMany: {},
                        create: itineraries.map((item) => ({
                            day: item.day,
                            title: item.title,
                            content: item.content,
                        })),
                    },
                }),
            },
            include: {
                destination: true,
                categories: { include: { category: true } },
                images: true,
                itineraries: true,
            },
        });
    }
};
exports.TourService = TourService;
exports.TourService = TourService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TourService);
//# sourceMappingURL=tour.service.js.map