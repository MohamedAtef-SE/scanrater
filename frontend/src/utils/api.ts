// API Client for ScanRater

const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  category: string;
  imageUrl?: string;
  description?: string;
  nutriScore?: string;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  reviews?: Review[];
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  userName: string;
  tags: string;
  createdAt: string;
  productId: string;
}

export interface Stats {
  totalProducts: number;
  totalReviews: number;
  avgRating: number;
}

export const api = {
  // Fetch all products
  getProducts: async (): Promise<Product[]> => {
    const response = await fetch(`${API_BASE_URL}/api/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  },

  // Fetch single product by barcode (includes full reviews)
  getProductByBarcode: async (barcode: string): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/api/products/${barcode}`);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('NOT_FOUND');
      }
      throw new Error('Failed to fetch product details');
    }
    return response.json();
  },

  // Register a new product
  createProduct: async (product: Omit<Product, 'id' | 'avgRating' | 'reviewCount' | 'createdAt' | 'updatedAt'>): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!response.ok) throw new Error('Failed to register product');
    return response.json();
  },

  // Submit a review for a barcode
  submitReview: async (barcode: string, review: { rating: number; comment: string; userName: string; tags: string }): Promise<Review> => {
    const response = await fetch(`${API_BASE_URL}/api/products/${barcode}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    });
    if (!response.ok) throw new Error('Failed to submit review');
    return response.json();
  },

  // Fetch site-wide statistics
  getStats: async (): Promise<Stats> => {
    const response = await fetch(`${API_BASE_URL}/api/stats`);
    if (!response.ok) throw new Error('Failed to fetch statistics');
    return response.json();
  },
};
