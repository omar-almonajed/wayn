/**
 * Shared Type Definitions for Wayn? (وين؟)
 */

export type Role = 'visitor' | 'customer' | 'merchant' | 'admin';

export interface User {
  id: string;
  email: string;
  username: string;
  role: Role;
  fullName: string;
  phone?: string;
  createdAt: string;
}

export interface Store {
  id: string;
  merchantId: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  neighborhoodAr: string;
  neighborhoodEn: string;
  addressAr: string;
  addressEn: string;
  latitude: number;
  longitude: number;
  phone: string;
  rating: number;
  reviewsCount: number;
  isOpen: boolean;
  image?: string;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string; // lucide icon identifier
}

export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  categoryId: string;
  sku?: string;
  image?: string;
  estimatedPriceSyp?: number; // Price range reference
}

export interface InventoryItem {
  id: string;
  productId: string;
  storeId: string;
  priceSyp: number; // Actual selling price in Syrian Pounds
  quantity: number; // Stock count
  isAvailable: boolean;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId?: string;
  storeId?: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  isRead: boolean;
  type: 'alert' | 'request_reply' | 'merchant_approval' | 'general';
  createdAt: string;
}

export interface ProductRequest {
  id: string;
  userId: string;
  userName: string;
  itemNameAr: string;
  itemNameEn: string;
  city: string;
  description: string;
  status: 'pending' | 'responded' | 'closed';
  createdAt: string;
  replies: ProductRequestReply[];
}

export interface ProductRequestReply {
  id: string;
  merchantId: string;
  merchantName: string;
  storeId: string;
  storeNameAr: string;
  storeNameEn: string;
  priceSyp: number;
  notes: string;
  isAvailable: boolean;
  createdAt: string;
}

export interface SearchLog {
  id: string;
  query: string;
  userId?: string;
  timestamp: string;
  categoryDetected?: string;
  resultsCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface AIConversation {
  id: string;
  userId?: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface AppState {
  currentUser: User | null;
  currentLanguage: 'ar' | 'en';
  searchQuery: string;
  selectedCategory: string | null;
  products: Product[];
  stores: Store[];
  inventory: InventoryItem[];
  categories: Category[];
  requests: ProductRequest[];
  favorites: string[]; // Product IDs
  notifications: Notification[];
}
