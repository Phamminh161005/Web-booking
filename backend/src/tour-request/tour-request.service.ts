import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';

@Injectable()
export class TourRequestService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateTourRequestDto) {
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

  async findMyRequests(userId: number) {
    return this.prisma.tourRequest.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
    });
  }

  async findAll(status?: string, search?: string) {
    return this.prisma.tourRequest.findMany({
      where: {
        ...(status
          ? { status: status as 'PENDING' | 'APPROVED' | 'REJECTED' }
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

  /**
   * USER chỉ xem yêu cầu của mình.
   * ADMIN / AGENT xem toàn bộ (kèm lọc).
   */
  async findAllForRole(
    userRole: string,
    userId: number,
    status?: string,
    search?: string,
  ) {
    if (userRole === 'USER') {
      return this.prisma.tourRequest.findMany({
        where: {
          userId,
          ...(status
            ? { status: status as 'PENDING' | 'APPROVED' | 'REJECTED' }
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

  async updateStatus(id: number, dto: UpdateTourRequestStatusDto) {
    const request = await this.prisma.tourRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Không tìm thấy yêu cầu tour');
    }

    return this.prisma.tourRequest.update({
      where: { id },
      data: { status: dto.status },
    });
  }
}
