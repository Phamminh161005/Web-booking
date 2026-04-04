/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  ParseIntPipe,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TourService } from './tour.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { FilesInterceptor } from '@nestjs/platform-express'; // Import thêm FilesInterceptor (có s)

@ApiTags('Tour')
@Controller('tours')
export class TourController {
  constructor(private readonly tourService: TourService) {}

  // 1. Lấy danh sách tour theo ID địa điểm (Hàm bạn vừa thêm - Đưa vào trong class)
  // Đường dẫn sẽ là: GET /tours/destination/:id
  @Get('destination/:id')
  @ApiOperation({ summary: 'Lấy danh sách tour theo ID địa điểm' })
  @ApiParam({ name: 'id', description: 'ID của Destination' })
  async findByDestination(@Param('id', ParseIntPipe) id: number) {
    // Truyền destinationId vào FilterTourDto để service xử lý
    return this.tourService.findAll({ destinationId: id });
  }

  // 2. CREATE TOUR
  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Tạo tour mới' })
  create(@Request() req, @Body() createTourDto: CreateTourDto) {
    return this.tourService.create(createTourDto, req.user);
  }

  // 3. GET LIST TOUR (Tất cả hoặc lọc qua query)
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tour (filter + pagination)' })
  findAll(@Query() query: FilterTourDto) {
    return this.tourService.findAll(query);
  }

  // 4. GET DETAIL
  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết tour' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tourService.findOne(id);
  }

  // 5. DELETE TOUR
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Xóa tour' })
  remove(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.tourService.remove(id, req.user);
  }

  // 6. UPDATE TOUR
  @Put(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Cập nhật tour' })
  update(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTourDto: UpdateTourDto,
  ) {
    return this.tourService.update(id, updateTourDto, req.user);
  }

  // ---------------------------------------------------------
  // 7. UPLOAD IMAGE & CREATE TOUR (Hàm quan trọng nhất)
  // ---------------------------------------------------------
  @Post('upload')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async uploadTour(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: any,
    @Request() req,
  ) {
    // Kiểm tra file
    if (!files || files.length === 0) {
      throw new BadRequestException('Vui lòng upload ít nhất 1 ảnh!');
    }

    const imageUrls = files.map((file) => `/uploads/${file.filename}`);

    // --- CHUẨN HÓA DỮ LIỆU TỪ FORMDATA ---
    const processedData = {
      ...body,
      // Ép kiểu số
      price: body.price ? Number(body.price) : 0,
      slot: body.slot ? Number(body.slot) : 0,
      destinationId: body.destinationId
        ? Number(body.destinationId)
        : undefined,
      startDate: body.startDate ? new Date(body.startDate) : new Date(),
      // Parse Itineraries (Mảng Object)
      itineraries: (() => {
        if (typeof body.itineraries === 'string') {
          try {
            return JSON.parse(body.itineraries);
          } catch {
            return [];
          }
        }
        return body.itineraries || [];
      })(),

      // FIX LỖI: Chuẩn hóa categoryIds luôn luôn là Mảng Số
      categoryIds: (() => {
        let rawIds = body.categoryIds;

        // 1. Nếu là chuỗi JSON (ví dụ "[1,2]"), hãy parse
        if (typeof rawIds === 'string') {
          try {
            const parsed = JSON.parse(rawIds);
            rawIds = parsed;
          } catch {
            // Nếu không phải JSON (ví dụ "1"), giữ nguyên để xử lý tiếp
          }
        }

        // 2. Ép về mảng
        const finalIds = Array.isArray(rawIds) ? rawIds : [rawIds];

        // 3. Chuyển tất cả phần tử sang Number và lọc bỏ giá trị rỗng
        return finalIds.map((id) => Number(id)).filter((id) => !isNaN(id));
      })(),

      image: imageUrls[0], // Ảnh đại diện là ảnh đầu tiên
      images: imageUrls, // Danh sách tất cả ảnh
    };

    try {
      // Gọi service tạo tour
      return await this.tourService.create(processedData, req.user);
    } catch (error) {
      console.error('LỖI KHI LƯU TOUR VÀO DATABASE:', error);
      throw new BadRequestException(
        `Không thể tạo tour: ${error.message || 'Lỗi dữ liệu'}`,
      );
    }
  }
}
