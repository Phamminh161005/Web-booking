import { Module } from '@nestjs/common';
import { TourRequestController } from './tour-request.controller';
import { TourRequestService } from './tour-request.service';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [MailModule],
  controllers: [TourRequestController],
  providers: [TourRequestService],
})
export class TourRequestModule {}
