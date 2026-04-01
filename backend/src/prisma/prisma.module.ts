import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Dòng này quan trọng: Biến nó thành Module toàn cầu (dùng ở đâu cũng được)
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // Xuất khẩu ra ngoài
})
export class PrismaModule {}
