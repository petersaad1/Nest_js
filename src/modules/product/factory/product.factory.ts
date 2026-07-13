import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { Product } from '../entities/product.entity';
import slugify from 'slugify';

export class ProductFactoryService {
  createProduct(createProduct: CreateProductDto) {
    return this.buildProduct(createProduct);
  }

  updateProduct(updateProduct: UpdateProductDto) {
    return this.buildProduct(updateProduct);
  }

  private buildProduct(input: CreateProductDto | UpdateProductDto) {
    const nextProduct = new Product();
    const normalizedName = input.name.toLocaleLowerCase();

    nextProduct.name = normalizedName;
    nextProduct.slug = slugify(input.name);
    nextProduct.price = input.price;
    nextProduct.stock = input.stock;
    nextProduct.description = input.description;
    nextProduct.discount = input.discount;
    nextProduct.discountType = input.discountType;
    nextProduct.sizes = input.sizes;
    nextProduct.colors = input.colors;
    nextProduct.brandId = input.brandId;
    nextProduct.categoryId = input.categoryId;
    nextProduct.mainImage = input.mainImage;
    nextProduct.subImages = input.subImages;

    return nextProduct;
  }
}
