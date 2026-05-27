import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductFilterDto } from './dto/product-filter.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get paginated products list with filters' })
  @ApiResponse({ status: 200, description: 'Paginated product list' })
  findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
  }

  @Get('featured')
  @Public()
  @ApiOperation({ summary: 'Get featured products' })
  @ApiResponse({ status: 200, description: 'List of featured products' })
  findFeatured() {
    return this.productsService.findFeatured();
  }

  @Get('best-sellers')
  @Public()
  @ApiOperation({ summary: 'Get best-selling products' })
  @ApiResponse({ status: 200, description: 'List of best-selling products' })
  findBestSellers() {
    return this.productsService.findBestSellers();
  }

  @Get('category/:slug')
  @Public()
  @ApiOperation({ summary: 'Get products by category slug' })
  @ApiResponse({ status: 200, description: 'Products in the specified category' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  findByCategory(@Param('slug') slug: string) {
    return this.productsService.findByCategory(slug);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get product details by slug' })
  @ApiResponse({ status: 200, description: 'Product details with category, vendor, images, FAQs, reviews' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN', 'PRODUCT_MANAGER')
  @ApiOperation({ summary: 'Create a new product (Admin/Product Manager)' })
  @ApiResponse({ status: 201, description: 'Product created successfully' })
  @ApiResponse({ status: 409, description: 'Product slug already exists' })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'PRODUCT_MANAGER')
  @ApiOperation({ summary: 'Update a product (Admin/Product Manager)' })
  @ApiResponse({ status: 200, description: 'Product updated successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  @Patch(':id/publish')
  @Roles('ADMIN', 'SUPER_ADMIN', 'PRODUCT_MANAGER')
  @ApiOperation({ summary: 'Publish a product (Admin/Product Manager)' })
  @ApiResponse({ status: 200, description: 'Product published successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  publish(@Param('id') id: string) {
    return this.productsService.publish(id);
  }

  @Patch(':id/archive')
  @Roles('ADMIN', 'SUPER_ADMIN', 'PRODUCT_MANAGER')
  @ApiOperation({ summary: 'Archive a product (Admin/Product Manager)' })
  @ApiResponse({ status: 200, description: 'Product archived successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  archive(@Param('id') id: string) {
    return this.productsService.archive(id);
  }

  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'PRODUCT_MANAGER')
  @ApiOperation({ summary: 'Soft delete a product (Admin/Product Manager)' })
  @ApiResponse({ status: 200, description: 'Product soft deleted successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
