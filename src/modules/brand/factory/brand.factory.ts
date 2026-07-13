import { Types } from 'mongoose';
import { CreateBrandDto } from '../dto/create-brand.dto';
import { Brand } from '../entities/brand.entity';
import slugify from 'slugify';
import { UpdateBrandDto } from '../dto/update-brand.dto';

export class BrandFactoryService {
  createBrand(createBrandDto: CreateBrandDto) {
    return this.buildBrand({
      name: createBrandDto.name,
      logo: createBrandDto.logo,
      folderId: createBrandDto.folderId,
      categoryIds: createBrandDto.categoryIds,
    });
  }

  updateBrand(updateBrandDto: UpdateBrandDto) {
    return this.buildBrand({
      name: updateBrandDto.name,
      logo: updateBrandDto.logo,
      folderId: updateBrandDto.folderId,
      categoryIds: updateBrandDto.categoryIds,
    });
  }

  private buildBrand(input: {
    name?: string;
    logo?: string;
    folderId?: string;
    categoryIds?: string[];
  }) {
    const nextBrand = new Brand();
    const normalizedName = input.name?.toLocaleLowerCase() ?? '';

    nextBrand.name = normalizedName;
    nextBrand.slug = slugify(normalizedName);
    nextBrand.logo = input.logo ?? '';
    nextBrand.folderId = input.folderId ?? '';
    nextBrand.categoryIds =
      input.categoryIds?.map((id) => new Types.ObjectId(id)) ?? [];

    return nextBrand;
  }
}
