import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
export declare class CategoryController {
    private readonly categoryService;
    constructor(categoryService: CategoryService);
    create(createCategoryDto: CreateCategoryDto): Promise<{
        name: string;
        description: string | null;
        id: number;
    }>;
    findAll(): Promise<{
        name: string;
        description: string | null;
        id: number;
    }[]>;
    findOne(id: number): Promise<{
        name: string;
        description: string | null;
        id: number;
    }>;
    update(id: number, updateData: {
        name?: string;
        description?: string;
    }): Promise<{
        name: string;
        description: string | null;
        id: number;
    }>;
    remove(id: number): Promise<{
        name: string;
        description: string | null;
        id: number;
    }>;
}
