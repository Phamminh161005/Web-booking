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
  UploadedFile,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TourService } from './tour.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Tour')
@Controller('tours')
export class TourController {
  constructor(private readonly tourService: TourService) {}

  // ---------------------------------------------------------
  // CREATE TOUR (ADMIN + AGENT)
  // ---------------------------------------------------------
  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Tạo tour mới' })
  create(@Request() req, @Body() createTourDto: CreateTourDto) {
    return this.tourService.create(createTourDto, req.user);
  }

  // ---------------------------------------------------------
  // GET LIST TOUR
  // ---------------------------------------------------------
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tour (filter + pagination)' })
  findAll(@Query() query: FilterTourDto) {
    return this.tourService.findAll(query);
  }

  // ---------------------------------------------------------
  // GET DETAIL
  // ---------------------------------------------------------
  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết tour' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tourService.findOne(id);
  }

  // ---------------------------------------------------------
  // DELETE TOUR
  // ---------------------------------------------------------
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Xóa tour' })
  remove(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.tourService.remove(id, req.user);
  }

  // ---------------------------------------------------------
  // UPDATE TOUR
  // ---------------------------------------------------------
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
  // UPLOAD IMAGE
  // ---------------------------------------------------------
  @Post('upload')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Upload ảnh' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: 2 * 1024 * 1024, // 🔥 max 2MB
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Không tìm thấy file ảnh!');
    }

    // validate file
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Chỉ cho phép upload ảnh!');
    }

    return {
      message: 'Upload thành công',
      imageUrl: `http://localhost:3000/uploads/${file.filename}`,
    };
  }
}
