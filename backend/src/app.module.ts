import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { DestinationsModule } from './destinations/destinations.module';
import { BookingModule } from './booking/booking.module';
import { PaymentModule } from './payment/payment.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CategoryModule } from './category/category.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { TourModule } from './tour/tour.module';
import { ReviewsModule } from './reviews/reviews.module';
import { TourRequestModule } from './tour-request/tour-request.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // load .env toàn project
    }),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
    }),
    UsersModule,
    AuthModule,
    PrismaModule,
    TourModule,
    DestinationsModule,
    BookingModule,
    ReviewsModule,
    CategoryModule,
    PaymentModule,
    DashboardModule,
    TourRequestModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
