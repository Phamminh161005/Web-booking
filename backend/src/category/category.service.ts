import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoryService {
  // Cấp quyền cho Đầu bếp (Service) gọi Phụ bếp (Prisma)
  constructor(private readonly prisma: PrismaService) {}

  // ---------------------------------------------------------
  // 1. THÊM MỚI (Create)
  // ---------------------------------------------------------
  async create(createCategoryDto: CreateCategoryDto) {
    // Phụ bếp chạy xuống kho kiểm tra xem tên này có ai dùng chưa
    const existingCategory = await this.prisma.category.findFirst({
      where: { name: createCategoryDto.name },
    });

    if (existingCategory) {
      throw new ConflictException(
        'Tên danh mục này đã tồn tại trong hệ thống!',
      );
    }

    // Nếu chưa có, tiến hành lưu vào kho
    return this.prisma.category.create({
      data: {
        name: createCategoryDto.name,
      },
    });
  }

  // ---------------------------------------------------------
  // 2. LẤY TẤT CẢ DANH SÁCH (Read All)
  // ---------------------------------------------------------
  async findAll() {
    // Trả về toàn bộ danh mục đang có trong kho
    return this.prisma.category.findMany();
  }

  // ---------------------------------------------------------
  // 3. LẤY CHI TIẾT 1 DANH MỤC (Read One)
  // ---------------------------------------------------------
  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Không tìm thấy danh mục có ID là ${id}`);
    }

    return category;
  }

  // ---------------------------------------------------------
  // 4. CẬP NHẬT/SỬA (Update)
  // ---------------------------------------------------------
  async update(id: number, updateData: { name?: string }) {
    // Bước 1: Gọi lại hàm findOne ở trên để check xem ID này có thật không
    await this.findOne(id);

    // Bước 2: Nếu khách muốn đổi tên mới, phải check xem tên mới có bị trùng không
    if (updateData.name) {
      const existingName = await this.prisma.category.findFirst({
        where: { name: updateData.name },
      });
      // Nếu tên bị trùng, và ID của cái trùng đó KHÁC với ID đang sửa -> Báo lỗi
      if (existingName && existingName.id !== id) {
        throw new ConflictException(
          'Tên danh mục này đã được sử dụng cho một danh mục khác!',
        );
      }
    }

    // Bước 3: Cập nhật vào kho
    return this.prisma.category.update({
      where: { id },
      data: updateData,
    });
  }

  // ---------------------------------------------------------
  // 5. XÓA DANH MỤC (Delete)
  // ---------------------------------------------------------
  async remove(id: number) {
    // Bước 1: Gọi lại hàm findOne để check xem ID này có thật không (không có thì lấy gì mà xóa)
    await this.findOne(id);

    // Bước 2: Xóa khỏi kho
    return this.prisma.category.delete({
      where: { id },
    });
  }
}
