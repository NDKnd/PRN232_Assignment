// Category related types and interfaces

// Backend category interface (from API)
export interface BackendCategory {
  categoryId?: number;
  categoryName?: string;
  categoryDescription?: string;
  parentCategoryId?: number | null;
  isActive?: boolean;
  inverseParentCategory?: any[];
  newsArticles?: any[];
  parentCategory?: any | null;
  createdDate?: string;
  createdAt?: string;
  id?: string;
  name?: string;
  description?: string;
}

// Frontend category interface (transformed)
export interface Category {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

// For API payloads
export interface CategoryCreatePayload {
  categoryName: string;
  categoryDescription: string;
  isActive: boolean;
}

export interface CategoryUpdatePayload extends CategoryCreatePayload {
  id?: string;
}
