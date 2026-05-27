// ============================================================================
// TYPES
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Vendor {
  id: string;
  name: string;
  description?: string;
  websiteUrl?: string;
  email?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

export interface ProductFAQ {
  id: string;
  question: string;
  answer: string;
}

export interface ProductReview {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user?: { name: string };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  stock: number;
  soldCount: number;
  ratingAverage: number;
  ratingCount: number;
  licenseType: string;
  durationDays?: number;
  platform: string;
  badge?: string;
  status: string;
  activationGuide?: string;
  legalNote?: string;
  categoryId: string;
  vendorId?: string;
  createdAt: string;
  category?: Category;
  vendor?: Vendor;
  images?: ProductImage[];
  faqs?: ProductFAQ[];
  reviews?: ProductReview[];
}

export interface LicenseKey {
  id: string;
  productId: string;
  keyValue: string;
  maskedKey: string;
  status: string;
  expiredAt?: string;
  soldAt?: string;
  product?: Product;
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  price: number;
  quantity: number;
  subtotal: number;
  product?: Product;
  licenseKey?: LicenseKey;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  transactionId?: string;
  paidAt?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  status: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp?: string;
  createdAt: string;
  items?: OrderItem[];
  payment?: Payment;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
