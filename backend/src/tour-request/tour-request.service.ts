import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';

@Injectable()
export class TourRequestService {
  private readonly logger = new Logger(TourRequestService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async create(userId: number, dto: CreateTourRequestDto) {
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
      .filter((e): e is string => Boolean(e?.trim()));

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
        .catch((err) =>
          this.logger.error('Gửi email thông báo cho agent thất bại', err),
        );
    }

    return row;
  }

  async findMyRequests(userId: number) {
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
        approvedBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
      orderBy: { id: 'desc' },
    });
  }

  /**
   * USER: chỉ yêu cầu của mình.
   * ADMIN: toàn bộ.
   * AGENT: toàn bộ (broadcast — ai duyệt trước được).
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

  async updateStatus(
    id: number,
    dto: UpdateTourRequestStatusDto,
    actor?: { id: number; role: string },
  ) {
    if (dto.status === 'PENDING') {
      throw new BadRequestException('Không thể đặt lại trạng thái chờ xử lý');
    }

    const existing = await this.prisma.tourRequest.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy yêu cầu tour');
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
          if (!cur) throw new NotFoundException('Không tìm thấy yêu cầu tour');
          if (cur.status === 'APPROVED') {
            throw new ConflictException(
              'Yêu cầu đã được một đối tác khác duyệt trước đó',
            );
          }
          throw new ConflictException(
            'Không thể duyệt yêu cầu ở trạng thái hiện tại',
          );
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
          .catch((err) =>
            this.logger.error('Gửi email xác nhận cho khách thất bại', err),
          );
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
          if (!cur) throw new NotFoundException('Không tìm thấy yêu cầu tour');
          throw new ConflictException('Yêu cầu đã được xử lý trước đó');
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

    throw new BadRequestException('Trạng thái không hợp lệ');
  }
}
