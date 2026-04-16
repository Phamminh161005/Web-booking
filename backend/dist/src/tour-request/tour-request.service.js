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
                    ? {
                        status: status,
                    }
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
                        ? {
                            status: status,
                        }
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
                            select: { id: true, fullName: true, email: true },
                        },
                    },
                });
            });
            if (!updated) {
                throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour sau khi duyệt');
            }
            try {
                const topAgents = await this.pickTopAgenciesForRequest(updated.id);
                const agencyEmails = topAgents
                    .map((a) => a.email)
                    .filter((e) => Boolean(e?.trim()));
                if (agencyEmails.length > 0) {
                    void this.mailService
                        .notifyAgentsNewTourRequest(agencyEmails, {
                        requestId: updated.id,
                        destination: updated.destination,
                        people: updated.people,
                        budget: updated.budget,
                        startDate: updated.startDate,
                        endDate: updated.endDate,
                        note: updated.note,
                        customerName: updated.user?.fullName ?? null,
                        customerEmail: updated.user?.email ?? null,
                    })
                        .catch((err) => this.logger.error('Gửi email thông báo yêu cầu tour cho đại lý thất bại', err));
                }
            }
            catch (err) {
                this.logger.error('Lỗi khi phân bổ đại lý cho yêu cầu tour đã duyệt', err);
            }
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
    async agentRespond(id, dto, actor) {
        if (actor.role !== 'AGENT') {
            throw new common_1.ForbiddenException('Chỉ đại lý mới có quyền phản hồi báo giá');
        }
        const request = await this.prisma.tourRequest.findUnique({
            where: { id },
            include: {
                user: {
                    select: { email: true, fullName: true },
                },
            },
        });
        if (!request) {
            throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour');
        }
        if (request.status !== 'APPROVED') {
            throw new common_1.BadRequestException('Chỉ có thể báo giá/từ chối khi yêu cầu đã được admin duyệt');
        }
        const agent = await this.prisma.user.findUnique({
            where: { id: actor.id },
            select: { fullName: true, email: true },
        });
        const agencyName = agent?.fullName || agent?.email || `Đại lý #${actor.id}`;
        if (!request.user?.email) {
            throw new common_1.BadRequestException('Khách hàng chưa có email để nhận phản hồi');
        }
        if (dto.action === 'QUOTE') {
            if (dto.price == null || dto.price < 0) {
                throw new common_1.BadRequestException('Vui lòng nhập giá báo hợp lệ');
            }
            if (!dto.itinerary?.trim()) {
                throw new common_1.BadRequestException('Vui lòng nhập lịch trình dự kiến');
            }
            await this.mailService.notifyUserQuoteSubmitted(request.user.email, {
                requestId: request.id,
                agencyName,
                price: Number(dto.price),
                itinerary: dto.itinerary,
                destination: request.destination,
                startDate: request.startDate,
                endDate: request.endDate,
            });
            await this.prisma.tourRequest.update({
                where: { id: request.id },
                data: { status: 'QUOTED' },
            });
            return {
                ok: true,
                message: 'Đã gửi báo giá và lịch trình tới khách hàng qua email.',
            };
        }
        await this.mailService.notifyUserQuoteRejected(request.user.email, {
            requestId: request.id,
            agencyName,
            destination: request.destination,
            reason: dto.note ?? null,
        });
        await this.prisma.tourRequest.update({
            where: { id: request.id },
            data: { status: 'AGENT_REJECTED' },
        });
        return {
            ok: true,
            message: 'Đã gửi email thông báo từ chối xử lý yêu cầu cho khách hàng.',
        };
    }
    async pickTopAgenciesForRequest(requestId) {
        const request = await this.prisma.tourRequest.findUnique({
            where: { id: requestId },
        });
        if (!request) {
            throw new common_1.NotFoundException('Không tìm thấy yêu cầu tour');
        }
        const agents = await this.prisma.user.findMany({
            where: { role: 'AGENT' },
            select: {
                id: true,
                email: true,
                fullName: true,
                tours: {
                    include: {
                        destination: true,
                        reviews: true,
                    },
                },
            },
        });
        if (!agents.length)
            return [];
        const scored = agents.map((agent) => {
            const allReviews = agent.tours.flatMap((t) => t.reviews ?? []);
            const ratingAvg = allReviews.length > 0
                ? allReviews.reduce((sum, r) => sum + r.rating, 0) /
                    allReviews.length
                : 0;
            const ratingScore = ratingAvg / 5;
            const destinationLower = request.destination.toLowerCase();
            const expertiseCount = agent.tours.filter((t) => t.destination?.name?.toLowerCase().includes(destinationLower)).length;
            const prices = agent.tours.map((t) => t.price).filter((p) => p != null);
            const avgPrice = prices.length > 0
                ? prices.reduce((sum, p) => sum + Number(p), 0) / prices.length
                : 0;
            let priceScore = 0;
            if (request.budget > 0 && avgPrice > 0) {
                const diffRatio = Math.abs(avgPrice - request.budget) / request.budget;
                priceScore = 1 / (1 + diffRatio);
            }
            const totalScore = ratingScore * 0.5 +
                (expertiseCount > 0 ? expertiseCount : 0) * 0.3 +
                priceScore * 0.2;
            return {
                ...agent,
                _metrics: {
                    ratingScore,
                    expertiseCount,
                    priceScore,
                    totalScore,
                },
            };
        });
        const maxExpertise = Math.max(...scored.map((a) => a._metrics.expertiseCount), 1);
        scored.sort((a, b) => (b._metrics.totalScore ?? 0) - (a._metrics.totalScore ?? 0));
        return scored.slice(0, 3).map((a) => ({
            id: a.id,
            email: a.email,
            fullName: a.fullName,
        }));
    }
};
exports.TourRequestService = TourRequestService;
exports.TourRequestService = TourRequestService = TourRequestService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        mail_service_1.MailService])
], TourRequestService);
//# sourceMappingURL=tour-request.service.js.map