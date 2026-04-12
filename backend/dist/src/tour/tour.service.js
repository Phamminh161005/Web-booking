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
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let TourService = class TourService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    normalizeCategoryIds(raw) {
        if (raw === undefined || raw === null || raw === '')
            return undefined;
        if (Array.isArray(raw)) {
            return raw.map((id) => Number(id)).filter((n) => !Number.isNaN(n));
        }
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed)
                    ? parsed.map((id) => Number(id)).filter((n) => !Number.isNaN(n))
                    : undefined;
            }
            catch {
                throw new common_1.BadRequestException('categoryIds không đúng định dạng JSON');
            }
        }
        return undefined;
    }
    normalizeItineraries(raw) {
        if (raw === undefined || raw === null || raw === '')
            return undefined;
        if (Array.isArray(raw))
            return raw;
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) ? parsed : undefined;
            }
            catch {
                throw new common_1.BadRequestException('itineraries không đúng định dạng JSON');
            }
        }
        return undefined;
    }
    assertStartDateRules(startDate) {
        const d = new Date(startDate);
        d.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (d < today) {
            throw new common_1.BadRequestException('Ngày khởi hành không được trong quá khứ');
        }
        const min = new Date(today);
        min.setDate(min.getDate() + 30);
        if (d < min) {
            throw new common_1.BadRequestException('Ngày khởi hành phải cách hôm nay ít nhất 30 ngày');
        }
    }
    async create(createTourDto, user) {
        const { categoryIds, images, itineraries, destinationId, ...tourData } = createTourDto;
        const initialStatus = user.role === 'ADMIN' ? 'OPEN' : 'PENDING';
        const catIds = this.normalizeCategoryIds(categoryIds);
        const itin = this.normalizeItineraries(itineraries);
        const startDateObj = new Date(String(tourData.startDate));
        if (Number.isNaN(startDateObj.getTime())) {
            throw new common_1.BadRequestException('Ngày khởi hành không hợp lệ');
        }
        this.assertStartDateRules(startDateObj);
        try {
            return await this.prisma.tour.create({
                data: {
                    ...tourData,
                    status: initialStatus,
                    agent: { connect: { id: user.id } },
                    destination: { connect: { id: Number(destinationId) } },
                    categories: this.buildCategories(catIds),
                    images: this.buildImages(images),
                    itineraries: this.buildItineraries(itin),
                },
                include: this.defaultInclude(),
            });
        }
        catch (error) {
            console.error('CREATE TOUR ERROR:', error);
            if (error instanceof common_1.BadRequestException)
                throw error;
            if (error instanceof client_1.Prisma.PrismaClientValidationError) {
                throw new common_1.BadRequestException('Dữ liệu tour không hợp lệ');
            }
            throw new common_1.InternalServerErrorException('Tạo tour thất bại');
        }
    }
    async createWithImages(body, imageUrls, user) {
        const { categoryIds, itineraries, destinationId, ...tourData } = body;
        const initialStatus = user.role === 'ADMIN' ? 'OPEN' : 'PENDING';
        if (!imageUrls || imageUrls.length === 0)
            throw new common_1.BadRequestException('Phải có ít nhất 1 ảnh');
        const catIds = this.normalizeCategoryIds(categoryIds);
        const itin = this.normalizeItineraries(itineraries);
        const destId = Number(destinationId);
        if (Number.isNaN(destId)) {
            throw new common_1.BadRequestException('destinationId không hợp lệ');
        }
        const price = Number(tourData.price);
        if (Number.isNaN(price)) {
            throw new common_1.BadRequestException('Giá tour không hợp lệ');
        }
        const rawSlot = tourData.slot;
        const slot = rawSlot === '' || rawSlot === undefined || rawSlot === null
            ? null
            : Number(rawSlot);
        if (slot !== null && Number.isNaN(slot)) {
            throw new common_1.BadRequestException('Số chỗ không hợp lệ');
        }
        const startRaw = tourData.startDate;
        const startDate = new Date(String(startRaw));
        if (Number.isNaN(startDate.getTime())) {
            throw new common_1.BadRequestException('Ngày khởi hành không hợp lệ');
        }
        this.assertStartDateRules(startDate);
        try {
            return await this.prisma.tour.create({
                data: {
                    name: String(tourData.name),
                    description: tourData.description != null
                        ? String(tourData.description)
                        : null,
                    price,
                    slot,
                    duration: tourData.duration != null
                        ? String(tourData.duration)
                        : null,
                    image: tourData.image != null
                        ? String(tourData.image)
                        : null,
                    startDate,
                    status: initialStatus,
                    agent: { connect: { id: user.id } },
                    destination: { connect: { id: destId } },
                    categories: this.buildCategories(catIds),
                    images: { create: imageUrls.map((url) => ({ url })) },
                    itineraries: this.buildItineraries(itin),
                },
                include: this.defaultInclude(),
            });
        }
        catch (error) {
            console.error('CREATE TOUR WITH IMAGES ERROR:', error);
            if (error instanceof common_1.BadRequestException)
                throw error;
            if (error instanceof client_1.Prisma.PrismaClientValidationError) {
                throw new common_1.BadRequestException('Dữ liệu tour không hợp lệ');
            }
            throw new common_1.InternalServerErrorException('Tạo tour thất bại');
        }
    }
    async findAll(query, restrictToAgentId) {
        const page = Number(query.page) > 0 ? Number(query.page) : 1;
        const itemsPerPage = Number(query.itemsPerPage) > 0 ? Number(query.itemsPerPage) : 10;
        const skip = (page - 1) * itemsPerPage;
        const where = {
            ...(restrictToAgentId != null && { agentId: restrictToAgentId }),
            ...(query.search && {
                name: { contains: query.search, mode: 'insensitive' },
            }),
            ...(query.destinationId && {
                destinationId: Number(query.destinationId),
            }),
            ...(query.categoryId && {
                categories: { some: { categoryId: Number(query.categoryId) } },
            }),
            ...(query.status && { status: query.status }),
            ...(query.minPrice || query.maxPrice
                ? {
                    price: {
                        gte: query.minPrice ? Number(query.minPrice) : undefined,
                        lte: query.maxPrice ? Number(query.maxPrice) : undefined,
                    },
                }
                : {}),
        };
        const [total, data] = await Promise.all([
            this.prisma.tour.count({ where }),
            this.prisma.tour.findMany({
                where,
                skip,
                take: itemsPerPage,
                orderBy: { createdAt: 'desc' },
                include: this.defaultIncludeList(),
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
                ...this.defaultInclude(),
                bookings: true,
                agent: true,
            },
        });
        if (!tour)
            throw new common_1.NotFoundException(`Không tìm thấy tour ID ${id}`);
        return tour;
    }
    async remove(id, user) {
        const tour = await this.findOne(id);
        if (user.role === 'AGENT' && tour.agentId !== user.id) {
            throw new common_1.ForbiddenException('Bạn không có quyền xóa tour của người khác');
        }
        try {
            return await this.prisma.$transaction(async (tx) => {
                await tx.tourImage.deleteMany({ where: { tourId: id } });
                await tx.itinerary.deleteMany({ where: { tourId: id } });
                await tx.tourCategory.deleteMany({ where: { tourId: id } });
                return await tx.tour.delete({ where: { id } });
            });
        }
        catch (error) {
            console.error('DELETE TOUR ERROR:', error);
            throw new common_1.InternalServerErrorException('Không thể xóa tour');
        }
    }
    async update(id, dto, user) {
        if (!dto)
            throw new common_1.BadRequestException('Dữ liệu không hợp lệ');
        const tour = await this.findOne(id);
        if (user.role === 'AGENT' && tour.agentId !== user.id) {
            throw new common_1.ForbiddenException('Không có quyền sửa tour này');
        }
        const categoryIds = typeof dto.categoryIds === 'string'
            ? JSON.parse(dto.categoryIds)
            : dto.categoryIds;
        const itineraries = typeof dto.itineraries === 'string'
            ? JSON.parse(dto.itineraries)
            : dto.itineraries;
        const images = typeof dto.images === 'string' ? JSON.parse(dto.images) : dto.images;
        const { categoryIds: _c, itineraries: _i, images: _img, status: incomingStatus, ...tourData } = dto;
        const updateData = {
            ...tourData,
            price: tourData.price ? Number(tourData.price) : undefined,
            slot: tourData.slot ? Number(tourData.slot) : undefined,
            destinationId: tourData.destinationId
                ? Number(tourData.destinationId)
                : undefined,
            startDate: tourData.startDate ? new Date(tourData.startDate) : undefined,
        };
        if (incomingStatus !== undefined &&
            incomingStatus !== null &&
            incomingStatus !== '') {
            updateData.status = incomingStatus;
        }
        if (updateData.startDate instanceof Date) {
            this.assertStartDateRules(updateData.startDate);
        }
        if (categoryIds && Array.isArray(categoryIds)) {
            updateData.categories = {
                deleteMany: {},
                create: categoryIds.map((cid) => ({
                    category: { connect: { id: Number(cid) } },
                })),
            };
        }
        if (itineraries && Array.isArray(itineraries)) {
            updateData.itineraries = {
                deleteMany: {},
                create: itineraries.map((item) => ({
                    day: Number(item.day),
                    title: item.title,
                    content: item.content,
                })),
            };
        }
        if (images && Array.isArray(images)) {
            updateData.images = {
                deleteMany: {},
                create: images.map((url) => ({ url })),
            };
        }
        try {
            return await this.prisma.tour.update({
                where: { id },
                data: updateData,
                include: { ...this.defaultInclude(), bookings: true },
            });
        }
        catch (error) {
            console.error('UPDATE ERROR:', error);
            if (error instanceof client_1.Prisma.PrismaClientValidationError) {
                throw new common_1.BadRequestException('Định dạng dữ liệu không hợp lệ');
            }
            throw new common_1.InternalServerErrorException('Cập nhật thất bại');
        }
    }
    buildCategories(categoryIds) {
        return {
            create: categoryIds?.map((id) => ({ category: { connect: { id } } })) || [],
        };
    }
    buildImages(images) {
        return { create: images?.map((url) => ({ url })) || [] };
    }
    buildItineraries(itineraries) {
        return {
            create: itineraries?.map((item) => ({
                day: Number(item.day),
                title: String(item.title),
                content: String(item.content),
            })) || [],
        };
    }
    defaultInclude() {
        return {
            destination: true,
            categories: { include: { category: true } },
            images: true,
            itineraries: true,
            reviews: { include: { user: true } },
        };
    }
    defaultIncludeList() {
        return {
            destination: true,
            categories: { include: { category: true } },
            images: true,
            bookings: true,
            agent: {
                select: { id: true, fullName: true, email: true },
            },
        };
    }
};
exports.TourService = TourService;
exports.TourService = TourService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TourService);
//# sourceMappingURL=tour.service.js.map