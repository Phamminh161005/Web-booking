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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOverviewStats() {
        const totalUsers = await this.prisma.user.count({
            where: { role: 'USER' },
        });
        const totalAgents = await this.prisma.user.count({
            where: { role: 'AGENT' },
        });
        const totalTours = await this.prisma.tour.count();
        const totalBookings = await this.prisma.bookingTour.count();
        const revenueResult = await this.prisma.bookingTour.aggregate({
            _sum: {
                totalPrice: true,
            },
            where: {
                status: 'CONFIRMED',
            },
        });
        const totalRevenue = revenueResult._sum.totalPrice || 0;
        const recentBookings = await this.prisma.bookingTour.findMany({
            take: 5,
            orderBy: {
                bookingDate: 'desc',
            },
            include: {
                user: {
                    select: {
                        fullName: true,
                        email: true,
                    },
                },
                tour: {
                    select: {
                        name: true,
                        price: true,
                    },
                },
            },
        });
        const recentTours = await this.prisma.tour.findMany({
            take: 5,
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                destination: true,
                agent: {
                    select: {
                        fullName: true,
                    },
                },
            },
        });
        const bookingStatusCounts = await this.prisma.bookingTour.groupBy({
            by: ['status'],
            _count: { _all: true },
        });
        const now = new Date();
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
        const bookingsInLastSixMonths = await this.prisma.bookingTour.findMany({
            where: {
                status: 'CONFIRMED',
                bookingDate: {
                    gte: sixMonthsAgo,
                },
            },
            select: {
                bookingDate: true,
                totalPrice: true,
            },
        });
        const revenueByMonthMap = new Map();
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            revenueByMonthMap.set(key, 0);
        }
        bookingsInLastSixMonths.forEach((booking) => {
            const key = `${booking.bookingDate.getFullYear()}-${String(booking.bookingDate.getMonth() + 1).padStart(2, '0')}`;
            if (!revenueByMonthMap.has(key))
                return;
            revenueByMonthMap.set(key, (revenueByMonthMap.get(key) || 0) + booking.totalPrice);
        });
        const monthlyRevenue = Array.from(revenueByMonthMap.entries()).map(([month, revenue]) => ({ month, revenue }));
        const destinationBookings = await this.prisma.bookingTour.groupBy({
            by: ['tourId'],
            _count: { _all: true },
        });
        const topTourIds = destinationBookings.map((item) => item.tourId);
        const tours = topTourIds.length
            ? await this.prisma.tour.findMany({
                where: { id: { in: topTourIds } },
                select: {
                    id: true,
                    destination: { select: { name: true } },
                },
            })
            : [];
        const tourMap = new Map();
        tours.forEach((tour) => {
            tourMap.set(tour.id, tour.destination.name);
        });
        const destinationCountMap = new Map();
        destinationBookings.forEach((item) => {
            const destinationName = tourMap.get(item.tourId);
            if (!destinationName)
                return;
            destinationCountMap.set(destinationName, (destinationCountMap.get(destinationName) || 0) + item._count._all);
        });
        const topDestinations = Array.from(destinationCountMap.entries())
            .map(([name, bookings]) => ({ name, bookings }))
            .sort((a, b) => b.bookings - a.bookings)
            .slice(0, 5);
        return {
            totalUsers,
            totalAgents,
            totalTours,
            totalBookings,
            totalRevenue,
            recentBookings,
            recentTours,
            bookingStatusCounts,
            monthlyRevenue,
            topDestinations,
        };
    }
    async getAgentStats(agentId) {
        const totalTours = await this.prisma.tour.count({
            where: {
                agentId: agentId,
            },
        });
        const totalBookings = await this.prisma.bookingTour.count({
            where: {
                tour: {
                    agentId: agentId,
                },
            },
        });
        const pendingBookings = await this.prisma.bookingTour.count({
            where: {
                tour: {
                    agentId: agentId,
                },
                status: 'PENDING',
            },
        });
        const confirmedBookings = await this.prisma.bookingTour.count({
            where: {
                tour: {
                    agentId: agentId,
                },
                status: 'CONFIRMED',
            },
        });
        const cancelledBookings = await this.prisma.bookingTour.count({
            where: {
                tour: {
                    agentId: agentId,
                },
                status: 'CANCELLED',
            },
        });
        const revenue = await this.prisma.bookingTour.aggregate({
            where: {
                tour: {
                    agentId: agentId,
                },
                status: 'CONFIRMED',
            },
            _sum: {
                totalPrice: true,
            },
        });
        const recentBookings = await this.prisma.bookingTour.findMany({
            where: {
                tour: {
                    agentId: agentId,
                },
            },
            take: 5,
            orderBy: {
                bookingDate: 'desc',
            },
            include: {
                user: true,
                tour: true,
            },
        });
        return {
            totalTours,
            totalBookings,
            pendingBookings,
            confirmedBookings,
            cancelledBookings,
            totalRevenue: revenue._sum.totalPrice || 0,
            recentBookings,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map