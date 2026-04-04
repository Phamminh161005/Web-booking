// categories/category.module.ts
import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';

@Module({
  controllers: [CategoryController], // QUAN TRỌNG: Phải có dòng này
  providers: [CategoryService], // QUAN TRỌNG: Phải có dòng này
})
export class CategoryModule {}
