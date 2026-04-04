import { Module } from '@nestjs/common';
import { TourRequestController } from './tour-request.controller';
import { TourRequestService } from './tour-request.service';

@Module({
  controllers: [TourRequestController],
  providers: [TourRequestService],
})
export class TourRequestModule {}
