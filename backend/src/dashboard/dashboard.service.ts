import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  // ================= ADMIN =================

  async getOverviewStats() {
    // tổng khách hàng
    const totalUsers = await this.prisma.user.count({
      where: { role: 'USER' },
    });

    // tổng agent
    const totalAgents = await this.prisma.user.count({
      where: { role: 'AGENT' },
    });

    // tổng tour
    const totalTours = await this.prisma.tour.count();

    // tổng booking
    const totalBookings = await this.prisma.bookingTour.count();

    // tổng doanh thu
    const revenueResult = await this.prisma.bookingTour.aggregate({
      _sum: {
        totalPrice: true,
      },
      where: {
        status: 'CONFIRMED',
      },
    });

    const totalRevenue = revenueResult._sum.totalPrice || 0;

    // 5 booking mới nhất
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

    // tour mới nhất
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

    return {
      totalUsers,
      totalAgents,
      totalTours,
      totalBookings,
      totalRevenue,
      recentBookings,
      recentTours,
    };
  }

  // ================= AGENT =================

  async getAgentStats(agentId: number) {
    // tổng tour của agent
    const totalTours = await this.prisma.tour.count({
      where: {
        agentId: agentId,
      },
    });

    // tổng booking
    const totalBookings = await this.prisma.bookingTour.count({
      where: {
        tour: {
          agentId: agentId,
        },
      },
    });

    // booking pending
    const pendingBookings = await this.prisma.bookingTour.count({
      where: {
        tour: {
          agentId: agentId,
        },
        status: 'PENDING',
      },
    });

    // booking confirmed
    const confirmedBookings = await this.prisma.bookingTour.count({
      where: {
        tour: {
          agentId: agentId,
        },
        status: 'CONFIRMED',
      },
    });

    // booking cancelled
    const cancelledBookings = await this.prisma.bookingTour.count({
      where: {
        tour: {
          agentId: agentId,
        },
        status: 'CANCELLED',
      },
    });

    // doanh thu agent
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

    // booking mới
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
}
