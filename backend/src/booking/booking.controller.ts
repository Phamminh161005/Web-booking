/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
  Put,
  Delete,
  Query,
} from '@nestjs/common';

import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

@ApiTags('Booking (Hệ thống Đặt Tour)')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  // =========================================
  // 1. USER ĐẶT TOUR
  // =========================================

  @Post()
  @Roles('USER', 'ADMIN', 'AGENT')
  @ApiOperation({ summary: 'Tạo đơn đặt tour' })
  create(@Request() req: AuthRequest, @Body() dto: CreateBookingDto) {
    return this.bookingService.create(req.user.id, dto);
  }

  // =========================================
  // 2. XEM BOOKING CỦA MÌNH
  // =========================================

  @Get('my')
  @Roles('USER', 'ADMIN', 'AGENT')
  @ApiOperation({
    summary: 'Lịch sử booking của tôi',
  })
  findMyBookings(@Request() req: AuthRequest) {
    return this.bookingService.findAll(req.user.id);
  }

  // =========================================
  // 3. XEM CHI TIẾT BOOKING
  // =========================================

  @Get(':id')
  @Roles('USER', 'ADMIN', 'AGENT')
  @ApiOperation({
    summary: 'Xem chi tiết booking',
  })
  findOne(@Request() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.bookingService.findOne(id, req.user.id, req.user.role as any);
  }

  // =========================================
  // 4. SỬA BOOKING
  // =========================================

  @Put(':id')
  @Roles('USER', 'ADMIN', 'AGENT')
  @ApiOperation({
    summary: 'Sửa booking',
  })
  update(
    @Request() req: AuthRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookingDto,
  ) {
    return this.bookingService.update(
      id,
      req.user.id,
      req.user.role as any,
      dto,
    );
  }

  // =========================================
  // 5. HỦY BOOKING
  // =========================================

  @Delete(':id')
  @Roles('USER', 'ADMIN', 'AGENT')
  @ApiOperation({
    summary: 'Hủy booking',
  })
  remove(@Request() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.bookingService.remove(id, req.user.id, req.user.role as any);
  }

  // =========================================
  // 6. AGENT + ADMIN XEM BOOKING
  // AGENT chỉ thấy tour của mình
  // ADMIN thấy tất cả
  // =========================================

  @Get('staff/all')
  @Roles('ADMIN', 'AGENT')
  findAllForStaff(
    @Request() req: AuthRequest,
    @Query() query: any, // Thêm dòng này để hứng status, date...
  ) {
    return this.bookingService.findAllForStaff(
      req.user.id,
      req.user.role as any,
      query, // Truyền query xuống Service để xử lý lọc trong Database
    );
  }

  // =========================================
  // 7. AGENT + ADMIN DUYỆT BOOKING
  // AGENT chỉ duyệt tour của mình
  // =========================================

  @Put('staff/status/:id')
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({
    summary: 'Duyệt hoặc từ chối booking (Admin & Agent)',
  })
  updateStatus(
    @Request() req: AuthRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string },
  ) {
    return this.bookingService.updateStatus(
      id,
      body.status as any,
      req.user.id,
      req.user.role as any,
    );
  }
}
