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

    const revenueByMonthMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        '0',
      )}`;
      revenueByMonthMap.set(key, 0);
    }

    bookingsInLastSixMonths.forEach((booking) => {
      const key = `${booking.bookingDate.getFullYear()}-${String(
        booking.bookingDate.getMonth() + 1,
      ).padStart(2, '0')}`;
      if (!revenueByMonthMap.has(key)) return;
      revenueByMonthMap.set(
        key,
        (revenueByMonthMap.get(key) || 0) + booking.totalPrice,
      );
    });

    const monthlyRevenue = Array.from(revenueByMonthMap.entries()).map(
      ([month, revenue]) => ({ month, revenue }),
    );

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

    const tourMap = new Map<number, string>();
    tours.forEach((tour) => {
      tourMap.set(tour.id, tour.destination.name);
    });

    const destinationCountMap = new Map<string, number>();
    destinationBookings.forEach((item) => {
      const destinationName = tourMap.get(item.tourId);
      if (!destinationName) return;
      destinationCountMap.set(
        destinationName,
        (destinationCountMap.get(destinationName) || 0) + item._count._all,
      );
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
