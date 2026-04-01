import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

// @Controller('categories') nghĩa là đường dẫn gốc sẽ là: http://localhost:3000/categories
@ApiTags('Category (Quản lý Danh mục Tour)')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // ---------------------------------------------------------
  // 1. Nhận order: THÊM DANH MỤC MỚI (POST /categories)
  // ---------------------------------------------------------
  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard) // Bật bảo vệ 2 lớp: Phải đăng nhập + Phải soi quyền
  @Roles('ADMIN') // Biển báo: Chỉ ADMIN
  @ApiOperation({ summary: 'Tạo danh mục mới (Chỉ Admin)' })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    // @Body() sẽ tóm lấy dữ liệu JSON mà khách hàng gửi lên, đưa qua DTO kiểm tra, rồi quăng cho Bếp
    return this.categoryService.create(createCategoryDto);
  }

  // ---------------------------------------------------------
  // 2. Nhận order: LẤY DANH SÁCH (GET /categories)
  // ---------------------------------------------------------
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả danh mục' })
  findAll() {
    return this.categoryService.findAll();
  }

  // ---------------------------------------------------------
  // 3. Nhận order: LẤY CHI TIẾT 1 CÁI (GET /categories/:id)
  // ---------------------------------------------------------
  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết 1 danh mục' })
  @ApiParam({ name: 'id', description: 'ID của danh mục' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id);
  }

  // ---------------------------------------------------------
  // 4. Nhận order: CẬP NHẬT/SỬA (PUT /categories/:id)
  // ---------------------------------------------------------
  @Put(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Cập nhật tên danh mục' })
  @ApiParam({ name: 'id', description: 'ID của danh mục cần sửa' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateData: { name?: string; description?: string },
  ) {
    return this.categoryService.update(id, updateData);
  }

  // ---------------------------------------------------------
  // 5. Nhận order: XÓA (DELETE /categories/:id)
  // ---------------------------------------------------------
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Xóa danh mục' })
  @ApiParam({ name: 'id', description: 'ID của danh mục cần xóa' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.remove(id);
  }
}
