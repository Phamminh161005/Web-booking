/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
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
    const page = query.page || 1;
    const itemsPerPage = query.itemsPerPage || 10;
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
      where.destinationId = query.destinationId;
    }

    // category
    if (query.categoryId) {
      where.categories = {
        some: {
          categoryId: query.categoryId,
        },
      };
    }

    // 🔥 filter giá
    if (query.minPrice || query.maxPrice) {
      where.price = {
        gte: query.minPrice,
        lte: query.maxPrice,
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
    const tour = await this.findOne(id);

    // 🔥 agent chỉ được xóa tour của mình
    if (user.role === 'AGENT' && tour.agentId !== user.id) {
      throw new ForbiddenException('Không có quyền xóa tour này');
    }

    return this.prisma.tour.delete({
      where: { id },
    });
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
