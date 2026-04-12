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
var TourRequestService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TourRequestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const mail_service_1 = require("../mail/mail.service");
let TourRequestService = TourRequestService_1 = class TourRequestService {
    prisma;
    mailService;
    logger = new common_1.Logger(TourRequestService_1.name);
    constructor(prisma, mailService) {
        this.prisma = prisma;
        this.mailService = mailService;
    }
    async create(userId, dto) {
        const row = await this.prisma.tourRequest.create({
            data: {
                userId,
                destination: dto.destination,
                people: Number(dto.people),
                budget: Number(dto.budget),
                startDate: new Date(dto.startDate),
                endDate: new Date(dto.endDate),
                note: dto.note || null,
            },
            include: {
                user: {
                    select: { id: true, email: true, fullName: true },
                },
            },
        });
        const agents = await this.prisma.user.findMany({
            where: { role: 'AGENT' },
            select: { email: true },
        });
        const agentEmails = agents
            .map((a) => a.email)
            .filter((e) => Boolean(e?.trim()));
        if (agentEmails.length > 0) {
            void this.mailService
                .notifyAgentsNewTourRequest(agentEmails, {
                requestId: row.id,
                destination: row.destination,
                people: row.people,
                budget: row.budget,
                startDate: row.startDate,
                endDate: row.endDate,
                note: row.note,
                customerName: row.user.fullName,
                customerEmail: row.user.email,
            })
                .catch((err) => this.logger.error('Gửi email thông báo cho agent thất bại', err));
        }
        return row;
    }
    async findMyRequests(userId) {
        return this.prisma.tourRequest.findMany({
            where: { userId },
            include: {
                approvedBy: {
                    select: { id: true, fullName: true, email: true },
                },
            },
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
                approvedBy: {
                    select: { id: true, fullName: true, email: true },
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
                    approvedBy: {
                        select: { id: true, fullName: true, email: true },
                    },
                },
                orderBy: { id: 'desc' },
            });
        }
        if (userRole === 'AGENT') {
            return this.findAll(status, search);
        }
        return this.findAll(status, search);
    }
    async updateStatus(id, dto, actor) {
        if (dto.status === 'PENDING') {
            throw new common_1.BadRequestException('Không thể đặt lại trạng thái chờ xử lý');
        }
        const existing = await this.prisma.tourRequest.findUnique({
            where: { id },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour');
        }
        if (dto.status === 'APPROVED') {
            const updated = await this.prisma.$transaction(async (tx) => {
                const r = await tx.tourRequest.updateMany({
                    where: { id, status: 'PENDING' },
                    data: {
                        status: 'APPROVED',
                        approvedById: actor?.id ?? null,
                        approvedAt: new Date(),
                    },
                });
                if (r.count === 0) {
                    const cur = await tx.tourRequest.findUnique({ where: { id } });
                    if (!cur)
                        throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour');
                    if (cur.status === 'APPROVED') {
                        throw new common_1.ConflictException('Yêu cầu đã được một đối tác khác duyệt trước đó');
                    }
                    throw new common_1.ConflictException('Không thể duyệt yêu cầu ở trạng thái hiện tại');
                }
                return tx.tourRequest.findUnique({
                    where: { id },
                    include: {
                        user: {
                            select: { email: true, fullName: true },
                        },
                        approvedBy: {
                            select: { fullName: true, email: true },
                        },
                    },
                });
            });
            if (updated?.user?.email) {
                void this.mailService
                    .sendTourRequestApprovedToUser(updated.user.email, {
                    requestId: updated.id,
                    destination: updated.destination,
                    people: updated.people,
                    budget: updated.budget,
                    startDate: updated.startDate,
                    endDate: updated.endDate,
                    note: updated.note,
                    agentName: updated.approvedBy?.fullName ?? null,
                })
                    .catch((err) => this.logger.error('Gửi email xác nhận cho khách thất bại', err));
            }
            return updated;
        }
        if (dto.status === 'REJECTED') {
            return this.prisma.$transaction(async (tx) => {
                const r = await tx.tourRequest.updateMany({
                    where: { id, status: 'PENDING' },
                    data: { status: 'REJECTED' },
                });
                if (r.count === 0) {
                    const cur = await tx.tourRequest.findUnique({ where: { id } });
                    if (!cur)
                        throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour');
                    throw new common_1.ConflictException('Yêu cầu đã được xử lý trước đó');
                }
                return tx.tourRequest.findUnique({
                    where: { id },
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                email: true,
                                phone: true,
                            },
                        },
                        approvedBy: {
                            select: { id: true, fullName: true, email: true },
                        },
                    },
                });
            });
        }
        throw new common_1.BadRequestException('Trạng thái không hợp lệ');
    }
};
exports.TourRequestService = TourRequestService;
exports.TourRequestService = TourRequestService = TourRequestService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        mail_service_1.MailService])
], TourRequestService);
//# sourceMappingURL=tour-request.service.js.map