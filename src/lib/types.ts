export interface Book {
  id: string;
  slug: string;
  title: string;
  author: string;
  description: string;
  longDescription?: string;
  coverUrl: string; // Vercel Blob URL
  fileKey: string; // Cloudflare R2 object key (PDF/EPUB) - never exposed to client directly
  fileFormat: 'pdf' | 'epub';
  fileSizeBytes?: number;
  priceUGX: number;
  compareAtPriceUGX?: number;
  genre: string;
  tags: string[];
  badge?: 'New Release' | 'Limited Edition' | 'Bestseller' | null;
  rating?: number;
  ratingCount?: number;
  pageCount?: number;
  publishedYear?: number;
  featured?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CartItem {
  bookId: string;
  slug: string;
  title: string;
  author: string;
  coverUrl: string;
  priceUGX: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export interface OrderItem {
  bookId: string;
  title: string;
  author: string;
  coverUrl: string;
  priceUGX: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  items: OrderItem[];
  subtotalUGX: number;
  discountUGX: number;
  totalUGX: number;
  couponCode?: string | null;
  status: OrderStatus;
  paymentProvider: 'julypay';
  paymentReference?: string | null;
  /** JulyPay's numeric transaction id - used to match incoming webhooks */
  providerTransactionId?: string | null;
  customerPhone?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number; // percent (0-100) or fixed UGX amount
  active: boolean;
  maxRedemptions?: number | null;
  timesRedeemed: number;
  expiresAt?: number | null;
  createdAt: number;
}

export interface Customer {
  id: string; // Firebase Auth UID
  email: string;
  name: string;
  photoURL?: string | null;
  totalOrders: number;
  totalSpentUGX: number;
  isAdmin: boolean;
  createdAt: number;
}

export interface SalesSummary {
  totalRevenueUGX: number;
  totalOrders: number;
  totalCustomers: number;
  totalBooksSold: number;
}
