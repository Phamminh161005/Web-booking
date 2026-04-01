/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, BadRequestException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------------------------------------------------------
  // 1. CREATE REVIEW
  // ---------------------------------------------------------
  async create(userId: number, dto: CreateReviewDto) {
    // 🔥 check đã booking chưa
    const hasBooked = await this.prisma.bookingTour.findFirst({
      where: {
        userId,
        tourId: dto.tourId,
        status: 'CONFIRMED',
      },
      include: {
        tour: true,
      },
    });

    if (!hasBooked) {
      throw new BadRequestException(
        'Bạn chưa đặt hoặc chưa được xác nhận tour này!',
      );
    }

    // 🔥 check tour đã kết thúc chưa
    if (hasBooked.tour.startDate > new Date()) {
      throw new BadRequestException(
        'Chỉ có thể đánh giá sau khi tour kết thúc!',
      );
    }

    // 🔥 check đã review chưa
    const existingReview = await this.prisma.reviewTour.findFirst({
      where: {
        userId,
        tourId: dto.tourId,
      },
    });

    if (existingReview) {
      throw new BadRequestException('Bạn đã đánh giá tour này rồi!');
    }

    return this.prisma.reviewTour.create({
      data: {
        userId,
        tourId: dto.tourId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: {
          select: {
            fullName: true,
            avatar: true,
          },
        },
      },
    });
  }

  // ---------------------------------------------------------
  // 2. GET ALL REVIEW BY TOUR
  // ---------------------------------------------------------
  async findAllByTour(tourId: number) {
    return this.prisma.reviewTour.findMany({
      where: { tourId },
      include: {
        user: {
          select: {
            fullName: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
