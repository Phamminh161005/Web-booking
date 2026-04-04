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
exports.TourRequestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TourRequestService = class TourRequestService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        return this.prisma.tourRequest.create({
            data: {
                userId,
                destination: dto.destination,
                people: Number(dto.people),
                budget: Number(dto.budget),
                startDate: new Date(dto.startDate),
                endDate: new Date(dto.endDate),
                note: dto.note || null,
            },
        });
    }
    async findMyRequests(userId) {
        return this.prisma.tourRequest.findMany({
            where: { userId },
            orderBy: { id: 'desc' },
        });
    }
    async findAll(status, search) {
        return this.prisma.tourRequest.findMany({
            where: {
                ...(status
                    ? { status: status }
                    : {}),
                ...(search
                    ? {
                        OR: [
                            { destination: { contains: search, mode: 'insensitive' } },
                            { note: { contains: search, mode: 'insensitive' } },
                            {
                                user: { fullName: { contains: search, mode: 'insensitive' } },
                            },
                            { user: { email: { contains: search, mode: 'insensitive' } } },
                        ],
                    }
                    : {}),
            },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                    },
                },
            },
            orderBy: { id: 'desc' },
        });
    }
    async findAllForRole(userRole, userId, status, search) {
        if (userRole === 'USER') {
            return this.prisma.tourRequest.findMany({
                where: {
                    userId,
                    ...(status
                        ? { status: status }
                        : {}),
                    ...(search
                        ? {
                            OR: [
                                { destination: { contains: search, mode: 'insensitive' } },
                                { note: { contains: search, mode: 'insensitive' } },
                            ],
                        }
                        : {}),
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
                orderBy: { id: 'desc' },
            });
        }
        return this.findAll(status, search);
    }
    async updateStatus(id, dto) {
        const request = await this.prisma.tourRequest.findUnique({
            where: { id },
        });
        if (!request) {
            throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour');
        }
        return this.prisma.tourRequest.update({
            where: { id },
            data: { status: dto.status },
        });
    }
};
exports.TourRequestService = TourRequestService;
exports.TourRequestService = TourRequestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TourRequestService);
//# sourceMappingURL=tour-request.service.js.map