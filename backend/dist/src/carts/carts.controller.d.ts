import { CartsService } from './carts.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
export declare class CartsController {
    private readonly cartsService;
    constructor(cartsService: CartsService);
    getCart(user: {
        id: string;
    }): Promise<{
        subtotal: number;
        items: ({
            product: {
                id: string;
                name: string;
                status: import("@prisma/client").$Enums.ProductStatus;
                slug: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                compareAtPrice: import("@prisma/client-runtime-utils").Decimal | null;
                stock: number;
                images: {
                    url: string;
                }[];
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            cartId: string;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    addItem(user: {
        id: string;
    }, dto: AddToCartDto): Promise<{
        subtotal: number;
        items: ({
            product: {
                id: string;
                name: string;
                status: import("@prisma/client").$Enums.ProductStatus;
                slug: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                compareAtPrice: import("@prisma/client-runtime-utils").Decimal | null;
                stock: number;
                images: {
                    url: string;
                }[];
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            cartId: string;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    updateItem(user: {
        id: string;
    }, id: string, dto: UpdateCartItemDto): Promise<{
        subtotal: number;
        items: ({
            product: {
                id: string;
                name: string;
                status: import("@prisma/client").$Enums.ProductStatus;
                slug: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                compareAtPrice: import("@prisma/client-runtime-utils").Decimal | null;
                stock: number;
                images: {
                    url: string;
                }[];
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            cartId: string;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    removeItem(user: {
        id: string;
    }, id: string): Promise<{
        subtotal: number;
        items: ({
            product: {
                id: string;
                name: string;
                status: import("@prisma/client").$Enums.ProductStatus;
                slug: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                compareAtPrice: import("@prisma/client-runtime-utils").Decimal | null;
                stock: number;
                images: {
                    url: string;
                }[];
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            cartId: string;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    clearCart(user: {
        id: string;
    }): Promise<{
        subtotal: number;
        items: ({
            product: {
                id: string;
                name: string;
                status: import("@prisma/client").$Enums.ProductStatus;
                slug: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                compareAtPrice: import("@prisma/client-runtime-utils").Decimal | null;
                stock: number;
                images: {
                    url: string;
                }[];
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            cartId: string;
        })[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
}
