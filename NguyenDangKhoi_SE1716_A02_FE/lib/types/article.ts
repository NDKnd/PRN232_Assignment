// Article/News related types and interfaces

// Backend article interface (from API)
export interface BackendArticle {
  newsArticleId?: number;
  newsTitle?: string;
  newsContent?: string;
  headline?: string;
  newsSource?: string;
  createdDate?: string;
  modifiedDate?: string;
  newsStatus?: boolean; // Backend returns boolean
  category?: {
    categoryId?: number;
    categoryName?: string;
    categoryDescription?: string;
  };
  createdBy?: {
    accountId?: number;
    accountName?: string;
    accountEmail?: string;
  };
  tags?: Array<{
    tagId?: number;
    tagName?: string;
  }>;
  // Fallback fields for different API responses
  id?: string;
  title?: string;
  content?: string;
  createdAt?: string;
}

// Frontend article interface (transformed)
export interface Article {
  id: string;
  title: string;
  content?: string;
  categoryId?: string; // For forms/editing
  headline?: string;
  newsSource?: string;
  createdAt?: string;
  modifiedDate?: string;
  newsStatus?: boolean; // Boolean for active/inactive status
  category?: {
    id: string;
    name: string;
    description?: string;
  };
  author?: {
    id: string;
    name?: string;
    email?: string;
  };
  tags?: Array<{
    id: string;
    name: string;
    note?: string; // Some tags may have notes
  }>;
}

// For articles table (simplified view)
export interface ArticleListItem {
  id: string;
  title: string;
  category: { id: string; name: string };
  createdAt: string;
  newsStatus?: boolean; // Add status field
  tags: Array<{ id: string; name: string }>;
}

// For API payloads (Frontend form data)
export interface ArticleCreatePayload {
  title: string;
  content: string;
  categoryId: string;
  headline?: string;
  newsSource?: string;
  newsStatus?: boolean;
  tagIds?: string[];
}

export interface ArticleUpdatePayload extends ArticleCreatePayload {
  id?: string;
}

// Backend API payload format (what gets sent to server)
export interface BackendArticlePayload {
  newsTitle: string;
  newsContent: string;
  categoryId: number;
  headline?: string;
  newsSource?: string;
  newsStatus?: boolean;
  tags?: Array<{
    tagId: number;
  }>;
}
