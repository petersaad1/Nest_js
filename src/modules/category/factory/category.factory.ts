import { UpdateCategoryDto } from '../dto/update-category.dto';
import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from './../dto/create-category.dto';
import slugify from 'slugify';

export class CategoryFactoryService {
  createCategory(createCategoryDto: CreateCategoryDto) {
    return this.buildCategory({
      name: createCategoryDto.name,
      logo: createCategoryDto.logo,
      folderId: createCategoryDto.folderId,
    });
  }

  updateCategory(updateCategoryDto: UpdateCategoryDto) {
    return this.buildCategory({
      name: updateCategoryDto.name,
      logo: updateCategoryDto.logo,
      folderId: updateCategoryDto.folderId,
    });
  }

  private buildCategory(input: {
    name?: string;
    logo?: string;
    folderId?: string;
  }) {
    const nextCategory = new Category();
    const normalizedName = input.name?.toLocaleLowerCase() ?? '';

    nextCategory.name = normalizedName;
    nextCategory.slug = slugify(normalizedName);
    nextCategory.logo = input.logo ?? '';
    nextCategory.folderId = input.folderId ?? '';

    return nextCategory;
  }
}
