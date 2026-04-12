import { Module } from '@nestjs/common';
import { TourRequestController } from './tour-request.controller';
import { TourRequestService } from './tour-request.service';
import { MailService } from 'src/mail/mail.service';

@Module({
  controllers: [TourRequestController],
  providers: [TourRequestService, MailService],
})
export class TourRequestModule {}
