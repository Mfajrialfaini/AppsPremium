import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, ProductStatus } from '@prisma/client';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductFilterDto } from './dto/product-filter.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: ProductFilterDto) {
    const page = filters.page || 1;
    const limit = filters.limit || 12;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
    };

    // Keyword search on name and description
    if (filters.keyword) {
      where.OR = [
        { name: { contains: filters.keyword } },
        { description: { contains: filters.keyword } },
        { shortDescription: { contains: filters.keyword } },
      ];
    }

    // Category filter by slug
    if (filters.category) {
      where.category = { slug: filters.category };
    }

    // Price range filter
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price.lte = filters.maxPrice;
      }
    }

    // Rating filter
    if (filters.rating !== undefined) {
      where.ratingAverage = { gte: filters.rating };
    }

    // Platform filter
    if (filters.platform) {
      where.platform = filters.platform;
    }

    // License type filter
    if (filters.licenseType) {
      where.licenseType = filters.licenseType;
    }

    // Badge filter
    if (filters.badge) {
      where.badge = filters.badge;
    }

    // Status filter (default to PUBLISHED for public queries if not specified)
    if (filters.status) {
      where.status = filters.status;
    }

    // Sort order
    let orderBy: Prisma.ProductOrderByWithRelationInput;
    switch (filters.sortBy) {
      case 'price_low':
        orderBy = { price: 'asc' };
        break;
      case 'price_high':
        orderBy = { price: 'desc' };
        break;
      case 'popular':
        orderBy = { soldCount: 'desc' };
        break;
      case 'rating':
        orderBy = { ratingAverage: 'desc' };
        break;
      case 'latest':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: true,
          vendor: true,
          images: {
            where: { isPrimary: true },
            take: 1,
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug, deletedAt: null },
      include: {
        category: true,
        vendor: true,
        images: { orderBy: { isPrimary: 'desc' } },
        faqs: { orderBy: { createdAt: 'asc' } },
        reviews: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }

    return product;
  }

  async findFeatured() {
    return this.prisma.product.findMany({
      where: {
        deletedAt: null,
        status: ProductStatus.PUBLISHED,
        OR: [
          { badge: 'featured' },
          { ratingAverage: { gte: 4.5 } },
        ],
      },
      orderBy: { ratingAverage: 'desc' },
      take: 8,
      include: {
        category: true,
        vendor: true,
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });
  }

  async findBestSellers() {
    return this.prisma.product.findMany({
      where: {
        deletedAt: null,
        status: ProductStatus.PUBLISHED,
      },
      orderBy: { soldCount: 'desc' },
      take: 10,
      include: {
        category: true,
        vendor: true,
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });
  }

  async findByCategory(categorySlug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    if (!category) {
      throw new NotFoundException(
        `Category with slug "${categorySlug}" not found`,
      );
    }

    return this.prisma.product.findMany({
      where: {
        categoryId: category.id,
        deletedAt: null,
        status: ProductStatus.PUBLISHED,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        vendor: true,
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });
  }

  async findRelated(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { categoryId: true },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${productId}" not found`);
    }

    return this.prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: productId },
        deletedAt: null,
        status: ProductStatus.PUBLISHED,
      },
      orderBy: { soldCount: 'desc' },
      take: 4,
      include: {
        category: true,
        vendor: true,
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });
  }

  async create(dto: CreateProductDto) {
    const slug = dto.slug || this.generateSlug(dto.name);

    const existing = await this.prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      throw new ConflictException(`Product with slug "${slug}" already exists`);
    }

    // Validate category exists
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) {
      throw new NotFoundException(
        `Category with ID "${dto.categoryId}" not found`,
      );
    }

    // Validate vendor exists if provided
    if (dto.vendorId) {
      const vendor = await this.prisma.vendor.findUnique({
        where: { id: dto.vendorId },
      });
      if (!vendor) {
        throw new NotFoundException(
          `Vendor with ID "${dto.vendorId}" not found`,
        );
      }
    }

    return this.prisma.product.create({
      data: {
        name: dto.name,
        slug,
        shortDescription: dto.shortDescription,
        description: dto.description,
        price: dto.price,
        compareAtPrice: dto.compareAtPrice,
        costPrice: dto.costPrice,
        stock: dto.stock ?? 0,
        licenseType: dto.licenseType,
        durationDays: dto.durationDays,
        platform: dto.platform,
        badge: dto.badge,
        status: dto.status ?? ProductStatus.DRAFT,
        activationGuide: dto.activationGuide,
        legalNote: dto.legalNote,
        categoryId: dto.categoryId,
        vendorId: dto.vendorId,
      },
      include: {
        category: true,
        vendor: true,
      },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    // Check slug uniqueness if changed
    if (dto.slug && dto.slug !== product.slug) {
      const existing = await this.prisma.product.findUnique({
        where: { slug: dto.slug },
      });
      if (existing) {
        throw new ConflictException(
          `Product with slug "${dto.slug}" already exists`,
        );
      }
    }

    // Validate category if changed
    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID "${dto.categoryId}" not found`,
        );
      }
    }

    // Validate vendor if changed
    if (dto.vendorId) {
      const vendor = await this.prisma.vendor.findUnique({
        where: { id: dto.vendorId },
      });
      if (!vendor) {
        throw new NotFoundException(
          `Vendor with ID "${dto.vendorId}" not found`,
        );
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
      },
      include: {
        category: true,
        vendor: true,
      },
    });
  }

  async remove(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async publish(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.PUBLISHED },
      include: {
        category: true,
        vendor: true,
      },
    });
  }

  async archive(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.ARCHIVED },
      include: {
        category: true,
        vendor: true,
      },
    });
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
