/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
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
import {
  AnyFilesInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';

@ApiTags('Tour')
@Controller('tours')
export class TourController {
  constructor(private readonly tourService: TourService) {}

  // =========================================================
  // 1. GET TOUR BY DESTINATION
  // =========================================================
  @Get('destination/:id')
  @ApiOperation({ summary: 'Lấy danh sách tour theo ID địa điểm' })
  @ApiParam({ name: 'id', description: 'ID của Destination' })
  findByDestination(@Param('id', ParseIntPipe) id: number) {
    return this.tourService.findAll({ destinationId: id });
  }

  // =========================================================
  // 2. CREATE TOUR (JSON)
  // =========================================================
  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Tạo tour mới' })
  create(@Request() req, @Body() createTourDto: CreateTourDto) {
    return this.tourService.create(createTourDto, req.user);
  }

  // =========================================================
  // 3. GET LIST TOUR
  // =========================================================
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tour (filter + pagination)' })
  findAll(@Query() query: FilterTourDto) {
    return this.tourService.findAll(query);
  }

  @Get('mine')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('AGENT')
  @ApiOperation({ summary: 'Danh sách tour của agent đang đăng nhập' })
  findMine(@Request() req, @Query() query: FilterTourDto) {
    return this.tourService.findAll(query, req.user.id);
  }

  // =========================================================
  // 4. GET DETAIL
  // =========================================================
  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết tour' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tourService.findOne(id);
  }

  // =========================================================
  // 5. DELETE TOUR
  // =========================================================
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Xóa tour' })
  remove(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.tourService.remove(id, req.user);
  }

  // =========================================================
  // 6. UPDATE TOUR
  // =========================================================
  @Put(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Cập nhật tour' })
  @UseInterceptors(AnyFilesInterceptor())
  update(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTourDto: UpdateTourDto,
  ) {
    console.log('Controller received body:', updateTourDto);
    return this.tourService.update(id, updateTourDto, req.user);
  }

  // =========================================================
  // 7. UPLOAD IMAGE + CREATE TOUR
  // =========================================================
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

      // 🔥 validate file
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(new BadRequestException('Chỉ chấp nhận file ảnh'), false);
        }
        cb(null, true);
      },

      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  @ApiOperation({ summary: 'Upload ảnh và tạo tour' })
  async uploadTour(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: CreateTourDto,
    @Request() req,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Vui lòng upload ít nhất 1 ảnh!');
    }

    const imageUrls = files.map((file) => `/uploads/${file.filename}`);

    return this.tourService.createWithImages(body, imageUrls, req.user);
  }
}
