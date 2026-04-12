/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { BookingStatus, TourStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  // ================= ADMIN =================
  async getOverviewStats() {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // Chạy song song các truy vấn cơ bản
    const [
      totalUsers,
      totalAgents,
      totalTours,
      totalBookings,
      revenueResult,
      recentBookings,
      recentTours,
      bookingStatusCounts,
      bookingsInLastSixMonths,
      destinationBookings,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: 'USER' } }),
      this.prisma.user.count({ where: { role: 'AGENT' } }),
      this.prisma.tour.count(),
      this.prisma.bookingTour.count(),
      this.prisma.bookingTour.aggregate({
        _sum: { totalPrice: true },
        where: { status: BookingStatus.CONFIRMED },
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
          status: BookingStatus.CONFIRMED,
          bookingDate: { gte: sixMonthsAgo },
        },
        select: { bookingDate: true, totalPrice: true },
      }),
      this.prisma.bookingTour.groupBy({
        by: ['tourId'],
        _count: { _all: true },
      }),
    ]);

    // --- Xử lý Doanh thu theo tháng (Giữ nguyên logic của bạn nhưng tối ưu map) ---
    const revenueByMonthMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      revenueByMonthMap.set(key, 0);
    }

    bookingsInLastSixMonths.forEach((b) => {
      const key = `${b.bookingDate.getFullYear()}-${String(b.bookingDate.getMonth() + 1).padStart(2, '0')}`;
      if (revenueByMonthMap.has(key)) {
        revenueByMonthMap.set(
          key,
          (revenueByMonthMap.get(key) || 0) + b.totalPrice,
        );
      }
    });

    // --- Xử lý Top Điểm đến ---
    const topTourIds = destinationBookings.map((item) => item.tourId);
    const tourDetails = await this.prisma.tour.findMany({
      where: { id: { in: topTourIds } },
      select: { id: true, destination: { select: { name: true } } },
    });

    const tourMap = new Map(tourDetails.map((t) => [t.id, t.destination.name]));
    const destinationCountMap = new Map<string, number>();

    destinationBookings.forEach((item) => {
      const name = tourMap.get(item.tourId);
      if (name) {
        destinationCountMap.set(
          name,
          (destinationCountMap.get(name) || 0) + item._count._all,
        );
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
      monthlyRevenue: Array.from(revenueByMonthMap.entries()).map(
        ([month, revenue]) => ({ month, revenue }),
      ),
      topDestinations: Array.from(destinationCountMap.entries())
        .map(([name, bookings]) => ({ name, bookings }))
        .sort((a, b) => b.bookings - a.bookings)
        .slice(0, 5),
    };
  }

  // ================= AGENT =================
  async getAgentStats(agentId: number) {
    const [
      tourStats,
      activeTourCount,
      bookingStats,
      revenueResult,
      recentBookings,
      bookingCountsByStatus,
    ] = await Promise.all([
      // Đếm các loại tour
      this.prisma.tour.count({ where: { agentId } }),
      this.prisma.tour.count({
        where: { agentId, status: TourStatus.OPEN },
      }),
      // Tổng booking
      this.prisma.bookingTour.count({ where: { tour: { agentId } } }),
      // Doanh thu
      this.prisma.bookingTour.aggregate({
        where: { tour: { agentId }, status: BookingStatus.CONFIRMED },
        _sum: { totalPrice: true },
      }),
      // Booking gần đây
      this.prisma.bookingTour.findMany({
        where: { tour: { agentId } },
        take: 5,
        orderBy: { bookingDate: 'desc' },
        include: { user: true, tour: true },
      }),
      // Gom nhóm booking theo status để lấy một lượt (Tối ưu hơn việc count 3 lần)
      this.prisma.bookingTour.groupBy({
        by: ['status'],
        where: { tour: { agentId } },
        _count: { _all: true },
      }),
    ]);

    // Mapping lại dữ liệu status từ groupBy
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
}
