/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma, Tour } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';

type AuthUser = {
  id: number;
  role: 'ADMIN' | 'AGENT' | 'USER';
};

@Injectable()
export class TourService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeCategoryIds(raw: unknown): number[] | undefined {
    if (raw === undefined || raw === null || raw === '') return undefined;
    if (Array.isArray(raw)) {
      return raw.map((id) => Number(id)).filter((n) => !Number.isNaN(n));
    }
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed)
          ? parsed.map((id) => Number(id)).filter((n) => !Number.isNaN(n))
          : undefined;
      } catch {
        throw new BadRequestException('categoryIds không đúng định dạng JSON');
      }
    }
    return undefined;
  }

  private normalizeItineraries(raw: unknown): any[] | undefined {
    if (raw === undefined || raw === null || raw === '') return undefined;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? parsed : undefined;
      } catch {
        throw new BadRequestException('itineraries không đúng định dạng JSON');
      }
    }
    return undefined;
  }

  private assertStartDateRules(startDate: Date) {
    const d = new Date(startDate);
    d.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (d < today) {
      throw new BadRequestException(
        'Ngày khởi hành không được trong quá khứ',
      );
    }
    const min = new Date(today);
    min.setDate(min.getDate() + 30);
    if (d < min) {
      throw new BadRequestException(
        'Ngày khởi hành phải cách hôm nay ít nhất 30 ngày',
      );
    }
  }

  // 1. CREATE TOUR
  async create(createTourDto: CreateTourDto, user: AuthUser) {
    const { categoryIds, images, itineraries, destinationId, ...tourData } =
      createTourDto;
    const initialStatus = user.role === 'ADMIN' ? 'OPEN' : 'PENDING';
    const catIds = this.normalizeCategoryIds(categoryIds);
    const itin = this.normalizeItineraries(itineraries);
    const startDateObj = new Date(
      String((tourData as { startDate?: unknown }).startDate),
    );
    if (Number.isNaN(startDateObj.getTime())) {
      throw new BadRequestException('Ngày khởi hành không hợp lệ');
    }
    this.assertStartDateRules(startDateObj);
    try {
      return await this.prisma.tour.create({
        data: {
          ...tourData,
          status: initialStatus,
          agent: { connect: { id: user.id } },
          destination: { connect: { id: Number(destinationId) } },
          categories: this.buildCategories(catIds),
          images: this.buildImages(images),
          itineraries: this.buildItineraries(itin),
        },
        include: this.defaultInclude(),
      });
    } catch (error) {
      console.error('CREATE TOUR ERROR:', error);
      if (error instanceof BadRequestException) throw error;
      if (error instanceof Prisma.PrismaClientValidationError) {
        throw new BadRequestException('Dữ liệu tour không hợp lệ');
      }
      throw new InternalServerErrorException('Tạo tour thất bại');
    }
  }

  // 2. CREATE TOUR WITH UPLOAD
  async createWithImages(
    body: CreateTourDto,
    imageUrls: string[],
    user: AuthUser,
  ) {
    const { categoryIds, itineraries, destinationId, ...tourData } = body;
    const initialStatus = user.role === 'ADMIN' ? 'OPEN' : 'PENDING';
    if (!imageUrls || imageUrls.length === 0)
      throw new BadRequestException('Phải có ít nhất 1 ảnh');

    const catIds = this.normalizeCategoryIds(categoryIds);
    const itin = this.normalizeItineraries(itineraries);
    const destId = Number(destinationId);
    if (Number.isNaN(destId)) {
      throw new BadRequestException('destinationId không hợp lệ');
    }

    const price = Number((tourData as { price?: unknown }).price);
    if (Number.isNaN(price)) {
      throw new BadRequestException('Giá tour không hợp lệ');
    }

    const rawSlot = (tourData as { slot?: unknown }).slot;
    const slot =
      rawSlot === '' || rawSlot === undefined || rawSlot === null
        ? null
        : Number(rawSlot);
    if (slot !== null && Number.isNaN(slot)) {
      throw new BadRequestException('Số chỗ không hợp lệ');
    }

    const startRaw = (tourData as { startDate?: unknown }).startDate;
    const startDate = new Date(String(startRaw));
    if (Number.isNaN(startDate.getTime())) {
      throw new BadRequestException('Ngày khởi hành không hợp lệ');
    }
    this.assertStartDateRules(startDate);

    try {
      return await this.prisma.tour.create({
        data: {
          name: String((tourData as { name?: unknown }).name),
          description:
            (tourData as { description?: unknown }).description != null
              ? String((tourData as { description: unknown }).description)
              : null,
          price,
          slot,
          duration:
            (tourData as { duration?: unknown }).duration != null
              ? String((tourData as { duration: unknown }).duration)
              : null,
          image:
            (tourData as { image?: unknown }).image != null
              ? String((tourData as { image: unknown }).image)
              : null,
          startDate,
          status: initialStatus,
          agent: { connect: { id: user.id } },
          destination: { connect: { id: destId } },
          categories: this.buildCategories(catIds),
          images: { create: imageUrls.map((url) => ({ url })) },
          itineraries: this.buildItineraries(itin),
        },
        include: this.defaultInclude(),
      });
    } catch (error) {
      console.error('CREATE TOUR WITH IMAGES ERROR:', error);
      if (error instanceof BadRequestException) throw error;
      if (error instanceof Prisma.PrismaClientValidationError) {
        throw new BadRequestException('Dữ liệu tour không hợp lệ');
      }
      throw new InternalServerErrorException('Tạo tour thất bại');
    }
  }

  // 3. FIND ALL
  async findAll(query: FilterTourDto, restrictToAgentId?: number) {
    const page = Number(query.page) > 0 ? Number(query.page) : 1;
    const itemsPerPage =
      Number(query.itemsPerPage) > 0 ? Number(query.itemsPerPage) : 10;
    const skip = (page - 1) * itemsPerPage;

    const where: Prisma.TourWhereInput = {
      ...(restrictToAgentId != null && { agentId: restrictToAgentId }),
      ...(query.search && {
        name: { contains: query.search, mode: 'insensitive' },
      }),
      ...(query.destinationId && {
        destinationId: Number(query.destinationId),
      }),
      ...(query.categoryId && {
        categories: { some: { categoryId: Number(query.categoryId) } },
      }),
      ...(query.status && { status: query.status }),
      ...(query.minPrice || query.maxPrice
        ? {
            price: {
              gte: query.minPrice ? Number(query.minPrice) : undefined,
              lte: query.maxPrice ? Number(query.maxPrice) : undefined,
            },
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.tour.count({ where }),
      this.prisma.tour.findMany({
        where,
        skip,
        take: itemsPerPage,
        orderBy: { createdAt: 'desc' },
        include: this.defaultIncludeList(),
      }),
    ]);

    return {
      data,
      total,
      currentPage: page,
      itemsPerPage,
      lastPage: Math.ceil(total / itemsPerPage),
    };
  }

  // 4. FIND ONE (Đã cập nhật để đồng bộ số lượng đặt chỗ)
  async findOne(id: number) {
    const tour = await this.prisma.tour.findUnique({
      where: { id },
      include: {
        ...this.defaultInclude(),
        bookings: true, // 🔥 QUAN TRỌNG: Include bookings để tính số lượng khách đã đặt
        agent: true,
      },
    });

    if (!tour) throw new NotFoundException(`Không tìm thấy tour ID ${id}`);
    return tour;
  }

  // 5. DELETE
  async remove(id: number, user: AuthUser) {
    const tour = await this.findOne(id);
    if (user.role === 'AGENT' && tour.agentId !== user.id) {
      throw new ForbiddenException(
        'Bạn không có quyền xóa tour của người khác',
      );
    }
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.tourImage.deleteMany({ where: { tourId: id } });
        await tx.itinerary.deleteMany({ where: { tourId: id } });
        await tx.tourCategory.deleteMany({ where: { tourId: id } });
        return await tx.tour.delete({ where: { id } });
      });
    } catch (error) {
      console.error('DELETE TOUR ERROR:', error);
      throw new InternalServerErrorException('Không thể xóa tour');
    }
  }

  // 6. UPDATE
  async update(id: number, dto: any, user: AuthUser) {
    if (!dto) throw new BadRequestException('Dữ liệu không hợp lệ');
    const tour = await this.findOne(id);
    if (user.role === 'AGENT' && tour.agentId !== user.id) {
      throw new ForbiddenException('Không có quyền sửa tour này');
    }

    const categoryIds =
      typeof dto.categoryIds === 'string'
        ? JSON.parse(dto.categoryIds)
        : dto.categoryIds;
    const itineraries =
      typeof dto.itineraries === 'string'
        ? JSON.parse(dto.itineraries)
        : dto.itineraries;
    const images =
      typeof dto.images === 'string' ? JSON.parse(dto.images) : dto.images;

    const {
      categoryIds: _c,
      itineraries: _i,
      images: _img,
      status: incomingStatus,
      ...tourData
    } = dto;

    const updateData: any = {
      ...tourData,
      price: tourData.price ? Number(tourData.price) : undefined,
      slot: tourData.slot ? Number(tourData.slot) : undefined,
      destinationId: tourData.destinationId
        ? Number(tourData.destinationId)
        : undefined,
      startDate: tourData.startDate ? new Date(tourData.startDate) : undefined,
    };

    if (
      incomingStatus !== undefined &&
      incomingStatus !== null &&
      incomingStatus !== ''
    ) {
      updateData.status = incomingStatus;
    }

    if (updateData.startDate instanceof Date) {
      this.assertStartDateRules(updateData.startDate);
    }

    if (categoryIds && Array.isArray(categoryIds)) {
      updateData.categories = {
        deleteMany: {},
        create: categoryIds.map((cid: any) => ({
          category: { connect: { id: Number(cid) } },
        })),
      };
    }

    if (itineraries && Array.isArray(itineraries)) {
      updateData.itineraries = {
        deleteMany: {},
        create: itineraries.map((item: any) => ({
          day: Number(item.day),
          title: item.title,
          content: item.content,
        })),
      };
    }

    if (images && Array.isArray(images)) {
      updateData.images = {
        deleteMany: {},
        create: images.map((url: string) => ({ url })),
      };
    }

    try {
      return await this.prisma.tour.update({
        where: { id },
        data: updateData,
        include: { ...this.defaultInclude(), bookings: true }, // Include bookings sau khi update
      });
    } catch (error) {
      console.error('UPDATE ERROR:', error);
      if (error instanceof Prisma.PrismaClientValidationError) {
        throw new BadRequestException('Định dạng dữ liệu không hợp lệ');
      }
      throw new InternalServerErrorException('Cập nhật thất bại');
    }
  }

  // --- HELPERS ---
  private buildCategories(categoryIds?: number[]) {
    return {
      create:
        categoryIds?.map((id) => ({ category: { connect: { id } } })) || [],
    };
  }

  private buildImages(images?: string[]) {
    return { create: images?.map((url) => ({ url })) || [] };
  }

  private buildItineraries(itineraries?: any[]) {
    return {
      create:
        itineraries?.map((item) => ({
          day: Number(item.day),
          title: String(item.title),
          content: String(item.content),
        })) || [],
    };
  }

  private defaultInclude() {
    return {
      destination: true,
      categories: { include: { category: true } },
      images: true,
      itineraries: true,
      reviews: { include: { user: true } },
    };
  }

  private defaultIncludeList() {
    return {
      destination: true,
      categories: { include: { category: true } },
      images: true,
      bookings: true, // Trang danh sách đã có cái này nên nó chạy đúng
      agent: {
        select: { id: true, fullName: true, email: true },
      },
    };
  }
}
