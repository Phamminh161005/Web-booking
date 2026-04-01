/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

@ApiTags('Reviews (Đánh giá & Bình luận)')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // --- VIẾT ĐÁNH GIÁ: Bắt buộc Đăng nhập ---
  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({
    summary: 'Viết đánh giá cho Tour (Yêu cầu: Đã tham gia Tour)',
  })
  create(
    @Request() req: AuthRequest,
    @Body() createReviewDto: CreateReviewDto,
  ) {
    return this.reviewsService.create(req.user.id, createReviewDto);
  }

  // --- XEM ĐÁNH GIÁ: Ai cũng xem được (Không cần Guard) ---
  @Get('tour/:tourId')
  @ApiOperation({ summary: 'Xem tất cả đánh giá của 1 Tour cụ thể' })
  @ApiParam({ name: 'tourId', description: 'ID của Tour cần xem đánh giá' })
  findAllByTour(@Param('tourId', ParseIntPipe) tourId: number) {
    return this.reviewsService.findAllByTour(tourId);
  }
}
