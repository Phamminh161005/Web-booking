import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
import { AgentRespondTourRequestDto } from './dto/agent-respond-tour-request.dto';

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
          ? {
              status: status as any,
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
            ? {
                status: status as any,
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
              select: { id: true, fullName: true, email: true },
            },
          },
        });
      });

      if (!updated) {
        throw new NotFoundException('Không tìm thấy yêu cầu tour sau khi duyệt');
      }

      // Sau khi admin duyệt, chọn ra tối đa 3 đại lý phù hợp nhất và gửi mail cho họ
      try {
        const topAgents = await this.pickTopAgenciesForRequest(updated.id);

        const agencyEmails = topAgents
          .map((a) => a.email)
          .filter((e): e is string => Boolean(e?.trim()));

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
            .catch((err) =>
              this.logger.error(
                'Gửi email thông báo yêu cầu tour cho đại lý thất bại',
                err,
              ),
            );
        }
      } catch (err) {
        this.logger.error(
          'Lỗi khi phân bổ đại lý cho yêu cầu tour đã duyệt',
          err,
        );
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

  async agentRespond(
    id: number,
    dto: AgentRespondTourRequestDto,
    actor: { id: number; role: string },
  ) {
    if (actor.role !== 'AGENT') {
      throw new ForbiddenException('Chỉ đại lý mới có quyền phản hồi báo giá');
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
      throw new NotFoundException('Không tìm thấy yêu cầu tour');
    }

    if (request.status !== 'APPROVED') {
      throw new BadRequestException(
        'Chỉ có thể báo giá/từ chối khi yêu cầu đã được admin duyệt',
      );
    }

    const agent = await this.prisma.user.findUnique({
      where: { id: actor.id },
      select: { fullName: true, email: true },
    });

    const agencyName = agent?.fullName || agent?.email || `Đại lý #${actor.id}`;

    if (!request.user?.email) {
      throw new BadRequestException('Khách hàng chưa có email để nhận phản hồi');
    }

    if (dto.action === 'QUOTE') {
      if (dto.price == null || dto.price < 0) {
        throw new BadRequestException('Vui lòng nhập giá báo hợp lệ');
      }
      if (!dto.itinerary?.trim()) {
        throw new BadRequestException('Vui lòng nhập lịch trình dự kiến');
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
        data: { status: 'QUOTED' as any },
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
      data: { status: 'AGENT_REJECTED' as any },
    });

    return {
      ok: true,
      message: 'Đã gửi email thông báo từ chối xử lý yêu cầu cho khách hàng.',
    };
  }

  /**
   * Lựa chọn tối đa 3 đại lý phù hợp nhất cho một yêu cầu tour
   * dựa trên: đánh giá, chuyên môn (tuyến điểm), phân khúc giá.
   */
  private async pickTopAgenciesForRequest(requestId: number) {
    const request = await this.prisma.tourRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Không tìm thấy yêu cầu tour');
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

    if (!agents.length) return [];

    // Tính điểm cho từng đại lý
    const scored = agents.map((agent) => {
      const allReviews = agent.tours.flatMap((t) => t.reviews ?? []);
      const ratingAvg =
        allReviews.length > 0
          ? allReviews.reduce((sum, r) => sum + r.rating, 0) /
            allReviews.length
          : 0;

      const ratingScore = ratingAvg / 5; // 0 - 1

      // Chuyên môn: số tour có destination gần với request.destination
      const destinationLower = request.destination.toLowerCase();
      const expertiseCount = agent.tours.filter((t) =>
        t.destination?.name?.toLowerCase().includes(destinationLower),
      ).length;

      // Gần với phân khúc giá: trung bình giá tour gần budget
      const prices = agent.tours.map((t) => t.price).filter((p) => p != null);
      const avgPrice =
        prices.length > 0
          ? prices.reduce((sum, p) => sum + Number(p), 0) / prices.length
          : 0;

      let priceScore = 0;
      if (request.budget > 0 && avgPrice > 0) {
        const diffRatio = Math.abs(avgPrice - request.budget) / request.budget;
        priceScore = 1 / (1 + diffRatio); // càng gần càng cao, ~0-1
      }

      const totalScore =
        ratingScore * 0.5 +
        // chuyên môn 30%
        (expertiseCount > 0 ? expertiseCount : 0) * 0.3 +
        // giá 20%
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

    // Chuẩn hoá expertiseCount theo max
    const maxExpertise = Math.max(
      ...scored.map((a) => a._metrics.expertiseCount),
      1,
    );

    scored.sort(
      (a, b) =>
        (b._metrics.totalScore ?? 0) - (a._metrics.totalScore ?? 0),
    );

    return scored.slice(0, 3).map((a) => ({
      id: a.id,
      email: a.email,
      fullName: a.fullName,
    }));
  }
}
