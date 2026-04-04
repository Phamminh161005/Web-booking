/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';

@Injectable()
export class TourService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------------------------------------------------------
  // 1. CREATE TOUR
  // ---------------------------------------------------------
  async create(createTourDto: CreateTourDto, user: any) {
    const { categoryIds, images, itineraries, ...tourData } = createTourDto;

    return this.prisma.tour.create({
      data: {
        ...tourData,
        agentId: user.id,

        categories: {
          create:
            categoryIds?.map((id) => ({
              category: {
                connect: { id },
              },
            })) || [],
        },

        images: {
          create: images?.map((url) => ({ url })) || [],
        },

        itineraries: {
          create:
            itineraries?.map((item) => ({
              day: item.day,
              title: item.title,
              content: item.content,
            })) || [],
        },
      },
      include: {
        destination: true,
        categories: { include: { category: true } },
        images: true,
        itineraries: true,
      },
    });
  }

  // ---------------------------------------------------------
  // 2. FIND ALL (FILTER + PAGINATION)
  // ---------------------------------------------------------
  async findAll(query: FilterTourDto) {
    const page = Number(query.page) > 0 ? Number(query.page) : 1;
    const itemsPerPage =
      Number(query.itemsPerPage) > 0 ? Number(query.itemsPerPage) : 10;
    const skip = (page - 1) * itemsPerPage;

    const where: Prisma.TourWhereInput = {};

    // search
    if (query.search) {
      where.name = {
        contains: query.search,
        mode: 'insensitive',
      };
    }

    // destination
    if (query.destinationId) {
      where.destinationId = Number(query.destinationId);
    }

    // category
    if (query.categoryId) {
      where.categories = {
        some: {
          categoryId: Number(query.categoryId),
        },
      };
    }

    // 🔥 filter giá
    if (query.minPrice || query.maxPrice) {
      where.price = {
        gte: query.minPrice ? Number(query.minPrice) : undefined,
        lte: query.maxPrice ? Number(query.maxPrice) : undefined,
      };
    }

    // 🔥 filter status
    if (query.status) {
      where.status = query.status;
    }

    const [total, data] = await Promise.all([
      this.prisma.tour.count({ where }),
      this.prisma.tour.findMany({
        where,
        skip,
        take: itemsPerPage,
        orderBy: { createdAt: 'desc' },
        include: {
          destination: true,
          categories: { include: { category: true } },
          images: true,
          bookings: true,
        },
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

  // ---------------------------------------------------------
  // 3. FIND ONE
  // ---------------------------------------------------------
  async findOne(id: number) {
    const tour = await this.prisma.tour.findUnique({
      where: { id },
      include: {
        destination: true,
        categories: { include: { category: true } },
        images: true,
        itineraries: true,
        reviews: true,
      },
    });

    if (!tour) {
      throw new NotFoundException(`Không tìm thấy tour ID ${id}`);
    }

    return tour;
  }

  // ---------------------------------------------------------
  // 4. DELETE TOUR (CHECK QUYỀN)
  // ---------------------------------------------------------
  async remove(id: number, user: any) {
    // 1. Kiểm tra tour có tồn tại không
    const tour = await this.prisma.tour.findUnique({
      where: { id },
    });

    if (!tour) {
      throw new NotFoundException(`Không tìm thấy tour với ID ${id}`);
    }

    // 2. Kiểm tra quyền (Nếu là AGENT thì chỉ được xóa tour của chính mình)
    if (user.role === 'AGENT' && tour.agentId !== user.id) {
      throw new ForbiddenException(
        'Bạn không có quyền xóa tour của người khác',
      );
    }

    try {
      // 3. Xóa tất cả các bảng "con" có chứa ID của tour này trước
      // Dùng $transaction để đảm bảo nếu một cái lỗi thì không xóa cái nào cả
      return await this.prisma.$transaction(async (tx) => {
        // Xóa ảnh phụ
        await tx.tourImage.deleteMany({ where: { tourId: id } });

        // Xóa lịch trình
        await tx.itinerary.deleteMany({ where: { tourId: id } });

        // Xóa liên kết danh mục
        await tx.tourCategory.deleteMany({ where: { tourId: id } });

        // Nếu có bảng Review hoặc Booking, bạn cũng phải xử lý hoặc chặn xóa nếu đã có khách đặt
        // await tx.review.deleteMany({ where: { tourId: id } });

        // 4. Cuối cùng mới xóa Tour chính
        return await tx.tour.delete({
          where: { id },
        });
      });
    } catch (error) {
      console.error('LỖI KHI XÓA TOUR:', error);
      throw new InternalServerErrorException(
        'Không thể xóa tour do có ràng buộc dữ liệu hoặc lỗi hệ thống.',
      );
    }
  }

  // ---------------------------------------------------------
  // 5. UPDATE TOUR (CHECK QUYỀN)
  // ---------------------------------------------------------
  async update(id: number, updateTourDto: UpdateTourDto, user: any) {
    const tour = await this.findOne(id);

    // 🔥 agent chỉ sửa tour của mình
    if (user.role === 'AGENT' && tour.agentId !== user.id) {
      throw new ForbiddenException('Không có quyền sửa tour này');
    }

    const { categoryIds, images, itineraries, ...tourData } = updateTourDto;

    return this.prisma.tour.update({
      where: { id },
      data: {
        ...tourData,

        ...(categoryIds && {
          categories: {
            deleteMany: {},
            create: categoryIds.map((id) => ({
              category: {
                connect: { id },
              },
            })),
          },
        }),

        ...(images && {
          images: {
            deleteMany: {},
            create: images.map((url) => ({ url })),
          },
        }),

        ...(itineraries && {
          itineraries: {
            deleteMany: {},
            create: itineraries.map((item) => ({
              day: item.day,
              title: item.title,
              content: item.content,
            })),
          },
        }),
      },
      include: {
        destination: true,
        categories: { include: { category: true } },
        images: true,
        itineraries: true,
      },
    });
  }
}
