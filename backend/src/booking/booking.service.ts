/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

import { BookingStatus, TourStatus, Role } from '@prisma/client';

@Injectable()
export class BookingService {
  constructor(private readonly prisma: PrismaService) {}

  // =====================================================
  // 1. CREATE BOOKING
  // =====================================================

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.guestCount <= 0) {
      throw new BadRequestException('Số lượng khách phải lớn hơn 0');
    }

    if (new Date(dto.tripDate) < new Date()) {
      throw new BadRequestException('Không thể đặt tour trong quá khứ');
    }

    const tour = await this.prisma.tour.findFirst({
      where: {
        id: dto.tourId,
        status: TourStatus.OPEN,
      },
    });

    if (!tour) {
      throw new NotFoundException('Tour không tồn tại hoặc đã đóng');
    }

    // kiểm tra slot
    const booked = await this.prisma.bookingTour.aggregate({
      where: {
        tourId: dto.tourId,
        status: BookingStatus.CONFIRMED,
      },
      _sum: { guestCount: true },
    });

    const usedSlot = booked._sum.guestCount || 0;

    if (usedSlot + dto.guestCount > (tour.slot ?? 0)) {
      throw new BadRequestException('Tour đã hết chỗ');
    }

    const totalPrice = tour.price * dto.guestCount;
    const earnedPoints = Math.floor(totalPrice / 100000);

    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.bookingTour.create({
        data: {
          userId,
          tourId: dto.tourId,
          tripDate: new Date(dto.tripDate),
          guestCount: dto.guestCount,
          totalPrice,
          status: BookingStatus.PENDING,
        },
        include: {
          tour: true,
          user: true,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          point: { increment: earnedPoints },
        },
      });

      return booking;
    });
  }

  // =====================================================
  // 2. USER BOOKING HISTORY
  // =====================================================

  async findAll(userId: number) {
    return this.prisma.bookingTour.findMany({
      where: { userId },
      include: {
        tour: true,
      },
      orderBy: {
        bookingDate: 'desc',
      },
    });
  }

  // =====================================================
  // 3. FIND ONE
  // =====================================================

  async findOne(id: number, userId: number, role: Role) {
    const booking = await this.prisma.bookingTour.findUnique({
      where: { id },
      include: {
        tour: true,
        user: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Không tìm thấy booking');
    }

    // USER chỉ xem của mình
    if (role === Role.USER && booking.userId !== userId) {
      throw new ForbiddenException('Không có quyền xem booking này');
    }

    if (role === Role.AGENT && booking.tour.agentId !== userId) {
      throw new ForbiddenException('Không có quyền xem booking này');
    }

    return booking;
  }

  // =====================================================
  // 4. UPDATE BOOKING
  // =====================================================

  async update(id: number, userId: number, role: Role, dto: UpdateBookingDto) {
    const booking = await this.prisma.bookingTour.findUnique({
      where: { id },
      include: { tour: true },
    });

    if (!booking) {
      throw new NotFoundException('Không tìm thấy booking');
    }

    if (role === Role.USER && booking.userId !== userId) {
      throw new ForbiddenException('Không có quyền sửa booking này');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Chỉ sửa được booking PENDING');
    }

    let newTotalPrice = booking.totalPrice;
    let newGuestCount = booking.guestCount;

    if (dto.guestCount) {
      if (dto.guestCount <= 0) {
        throw new BadRequestException('Số khách phải lớn hơn 0');
      }

      const booked = await this.prisma.bookingTour.aggregate({
        where: {
          tourId: booking.tourId,
          status: BookingStatus.CONFIRMED,
        },
        _sum: { guestCount: true },
      });

      const usedSlot = booked._sum.guestCount || 0;

      if (usedSlot + dto.guestCount > (booking.tour.slot ?? 0)) {
        throw new BadRequestException('Tour đã hết chỗ');
      }

      newGuestCount = dto.guestCount;
      newTotalPrice = booking.tour.price * dto.guestCount;
    }

    return this.prisma.bookingTour.update({
      where: { id },
      data: {
        tripDate: dto.tripDate ? new Date(dto.tripDate) : booking.tripDate,
        guestCount: newGuestCount,
        totalPrice: newTotalPrice,
      },
    });
  }

  // =====================================================
  // 5. DELETE BOOKING
  // =====================================================

  async remove(id: number, userId: number, role: Role) {
    const booking = await this.prisma.bookingTour.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Không tìm thấy booking');
    }

    if (role === Role.USER && booking.userId !== userId) {
      throw new ForbiddenException('Không có quyền hủy booking này');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Không thể hủy booking đã xác nhận');
    }

    const points = Math.floor(booking.totalPrice / 100000);

    return this.prisma.$transaction(async (tx) => {
      await tx.bookingTour.delete({
        where: { id },
      });

      await tx.user.update({
        where: { id: booking.userId },
        data: {
          point: { decrement: points },
        },
      });

      return {
        message: 'Đã hủy booking thành công',
      };
    });
  }

  // =====================================================
  // 6. ADMIN + AGENT XEM BOOKING
  // =====================================================

  async findAllForStaff(
    userId: number,
    role: Role,
    query?: { status?: string },
  ) {
    const statusFilter =
      query?.status === 'PENDING' ||
      query?.status === 'CONFIRMED' ||
      query?.status === 'CANCELLED'
        ? { status: query.status as BookingStatus }
        : {};

    const staffInclude = {
      tour: { include: { destination: true } },
      user: true,
    } as const;

    if (role === Role.ADMIN) {
      return this.prisma.bookingTour.findMany({
        where: { ...statusFilter },
        include: staffInclude,
        orderBy: {
          bookingDate: 'desc',
        },
      });
    }

    if (role === Role.AGENT) {
      return this.prisma.bookingTour.findMany({
        where: {
          ...statusFilter,
          tour: {
            agentId: userId,
          },
        },
        include: staffInclude,
        orderBy: {
          bookingDate: 'desc',
        },
      });
    }

    throw new ForbiddenException('Không có quyền truy cập');
  }

  // =====================================================
  // 7. UPDATE STATUS
  // =====================================================

  async updateStatus(
    id: number,
    status: BookingStatus,
    userId: number,
    role: Role,
  ) {
    const booking = await this.prisma.bookingTour.findUnique({
      where: { id },
      include: {
        tour: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Không tìm thấy booking');
    }

    if (!Object.values(BookingStatus).includes(status)) {
      throw new BadRequestException('Status không hợp lệ');
    }

    // AGENT chỉ duyệt tour của mình
    if (role === Role.AGENT && booking.tour.agentId !== userId) {
      throw new ForbiddenException('Không có quyền duyệt booking này');
    }

    return this.prisma.bookingTour.update({
      where: { id },
      data: {
        status,
      },
    });
  }
}
