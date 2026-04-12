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
const client_1 = require("@prisma/client");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOverviewStats() {
        const now = new Date();
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
        const [totalUsers, totalAgents, totalTours, totalBookings, revenueResult, recentBookings, recentTours, bookingStatusCounts, bookingsInLastSixMonths, destinationBookings,] = await Promise.all([
            this.prisma.user.count({ where: { role: 'USER' } }),
            this.prisma.user.count({ where: { role: 'AGENT' } }),
            this.prisma.tour.count(),
            this.prisma.bookingTour.count(),
            this.prisma.bookingTour.aggregate({
                _sum: { totalPrice: true },
                where: { status: client_1.BookingStatus.CONFIRMED },
            }),
            this.prisma.bookingTour.findMany({
                take: 5,
                orderBy: { bookingDate: 'desc' },
                include: {
                    user: { select: { fullName: true, email: true } },
                    tour: { select: { name: true, price: true } },
                },
            }),
            this.prisma.tour.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    destination: true,
                    agent: { select: { fullName: true } },
                },
            }),
            this.prisma.bookingTour.groupBy({
                by: ['status'],
                _count: { _all: true },
            }),
            this.prisma.bookingTour.findMany({
                where: {
                    status: client_1.BookingStatus.CONFIRMED,
                    bookingDate: { gte: sixMonthsAgo },
                },
                select: { bookingDate: true, totalPrice: true },
            }),
            this.prisma.bookingTour.groupBy({
                by: ['tourId'],
                _count: { _all: true },
            }),
        ]);
        const revenueByMonthMap = new Map();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            revenueByMonthMap.set(key, 0);
        }
        bookingsInLastSixMonths.forEach((b) => {
            const key = `${b.bookingDate.getFullYear()}-${String(b.bookingDate.getMonth() + 1).padStart(2, '0')}`;
            if (revenueByMonthMap.has(key)) {
                revenueByMonthMap.set(key, (revenueByMonthMap.get(key) || 0) + b.totalPrice);
            }
        });
        const topTourIds = destinationBookings.map((item) => item.tourId);
        const tourDetails = await this.prisma.tour.findMany({
            where: { id: { in: topTourIds } },
            select: { id: true, destination: { select: { name: true } } },
        });
        const tourMap = new Map(tourDetails.map((t) => [t.id, t.destination.name]));
        const destinationCountMap = new Map();
        destinationBookings.forEach((item) => {
            const name = tourMap.get(item.tourId);
            if (name) {
                destinationCountMap.set(name, (destinationCountMap.get(name) || 0) + item._count._all);
            }
        });
        return {
            totalUsers,
            totalAgents,
            totalTours,
            totalBookings,
            totalRevenue: revenueResult._sum.totalPrice || 0,
            recentBookings,
            recentTours,
            bookingStatusCounts,
            monthlyRevenue: Array.from(revenueByMonthMap.entries()).map(([month, revenue]) => ({ month, revenue })),
            topDestinations: Array.from(destinationCountMap.entries())
                .map(([name, bookings]) => ({ name, bookings }))
                .sort((a, b) => b.bookings - a.bookings)
                .slice(0, 5),
        };
    }
    async getAgentStats(agentId) {
        const [tourStats, activeTourCount, bookingStats, revenueResult, recentBookings, bookingCountsByStatus,] = await Promise.all([
            this.prisma.tour.count({ where: { agentId } }),
            this.prisma.tour.count({
                where: { agentId, status: client_1.TourStatus.OPEN },
            }),
            this.prisma.bookingTour.count({ where: { tour: { agentId } } }),
            this.prisma.bookingTour.aggregate({
                where: { tour: { agentId }, status: client_1.BookingStatus.CONFIRMED },
                _sum: { totalPrice: true },
            }),
            this.prisma.bookingTour.findMany({
                where: { tour: { agentId } },
                take: 5,
                orderBy: { bookingDate: 'desc' },
                include: { user: true, tour: true },
            }),
            this.prisma.bookingTour.groupBy({
                by: ['status'],
                where: { tour: { agentId } },
                _count: { _all: true },
            }),
        ]);
        const statusMap = { PENDING: 0, CONFIRMED: 0, CANCELLED: 0 };
        bookingCountsByStatus.forEach((item) => {
            statusMap[item.status] = item._count._all;
        });
        return {
            totalTours: tourStats,
            activeTours: activeTourCount,
            totalBookings: bookingStats,
            pendingBookings: statusMap.PENDING,
            confirmedBookings: statusMap.CONFIRMED,
            cancelledBookings: statusMap.CANCELLED,
            totalRevenue: revenueResult._sum.totalPrice || 0,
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