// API client functions
import { getAuthHeader, getTokenFromStorage } from "./auth";
import { parseApiError } from "./error-handler";
import type {
  BackendAccount,
  Account,
  BackendCategory,
  Category,
  BackendArticle,
  Article,
  BackendTag,
  Tag,
  ApiResponse,
} from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

// Helper to unwrap API responses that come in format: { message, statusCode, data }
function unwrapResponse(body: any) {
  // If response has a 'data' property, return it (common API wrapper pattern)
  if (body && typeof body === "object" && "data" in body) {
    return body.data;
  }
  // Otherwise return the body as-is (direct data response)
  return body;
}

// Transform Backend NewsArticle to Frontend Article format
function transformArticle(backendArticle: BackendArticle): Article | null {
  if (!backendArticle) return null;

  return {
    id:
      backendArticle.newsArticleId?.toString() ||
      backendArticle.id ||
      "unknown",
    title: backendArticle.newsTitle || backendArticle.title || "Untitled",
    content: backendArticle.newsContent || backendArticle.content,
    headline: backendArticle.headline,
    newsSource: backendArticle.newsSource,
    createdAt: backendArticle.createdDate || backendArticle.createdAt,
    modifiedDate: backendArticle.modifiedDate,
    newsStatus: backendArticle.newsStatus, // Keep as boolean
    category: backendArticle.category
      ? {
          id: backendArticle.category.categoryId?.toString() || "unknown",
          name: backendArticle.category.categoryName || "Unknown",
          description: backendArticle.category.categoryDescription,
        }
      : undefined,
    categoryId: backendArticle.category?.categoryId?.toString(), // Add for editing
    author: backendArticle.createdBy
      ? {
          id: backendArticle.createdBy.accountId?.toString() || "unknown",
          name: backendArticle.createdBy.accountName,
          email: backendArticle.createdBy.accountEmail,
        }
      : undefined,
    tags:
      backendArticle.tags?.map((tag: any) => ({
        id: tag.tagId?.toString() || tag.id,
        name: tag.tagName || tag.name,
        note: tag.note,
      })) || [],
  };
}

// Transform Backend Category to Frontend format
function transformCategory(backendCategory: BackendCategory): Category | null {
  if (!backendCategory) return null;

  return {
    id:
      backendCategory.categoryId?.toString() || backendCategory.id || "unknown",
    name: backendCategory.categoryName || backendCategory.name || "Unknown",
    description: backendCategory.categoryDescription || "",
    isActive: backendCategory.isActive ?? true,
    createdAt: backendCategory.createdDate || backendCategory.createdAt || "",
  };
}

// Transform Backend SystemAccount to Frontend format
function transformAccount(backendAccount: BackendAccount): Account | null {
  if (!backendAccount) return null;

  return {
    id: backendAccount.accountId?.toString() || backendAccount.id || "unknown",
    name: backendAccount.accountName || backendAccount.name || "Unknown",
    email: backendAccount.accountEmail || backendAccount.email || "",
    role:
      backendAccount.accountRole === 0
        ? "Admin"
        : backendAccount.accountRole === 1
        ? "Staff"
        : "Lecturer",
  };
}

// Transform Backend Tag to Frontend format
function transformTag(backendTag: BackendTag): Tag | null {
  if (!backendTag) return null;

  return {
    id: backendTag.tagId?.toString() || backendTag.id || "unknown",
    name: backendTag.tagName || backendTag.name || "Unknown",
    description: backendTag.tagDescription || backendTag.description,
  };
}

// Transform Frontend Article data to Backend format (for POST/PUT)
function transformArticleToBackend(frontendData: any): any {
  console.log("🔄 transformArticleToBackend input:", frontendData);

  const payload: any = {
    newsTitle: frontendData.title,
    newsContent: frontendData.content,
    categoryId: parseInt(frontendData.categoryId),
  };

  // Optional fields
  if (frontendData.headline) {
    payload.headline = frontendData.headline;
  }

  if (frontendData.newsSource) {
    payload.newsSource = frontendData.newsSource;
  }

  // Default to true if not specified
  payload.newsStatus =
    frontendData.newsStatus !== undefined ? frontendData.newsStatus : true;

  // Tags array if provided - backend expects List<int> TagIds
  if (frontendData.tagIds && Array.isArray(frontendData.tagIds)) {
    payload.tagIds = frontendData.tagIds.map((tagId: string) =>
      parseInt(tagId)
    );
  }

  console.log("✅ transformArticleToBackend output:", payload);
  return payload;
}

// Transform Frontend Category data to Backend format
function transformCategoryToBackend(frontendData: any): any {
  const payload: any = {
    categoryName: frontendData.name || frontendData.categoryName,
    categoryDescription:
      frontendData.description || frontendData.categoryDescription || "",
    isActive:
      frontendData.isActive !== undefined ? frontendData.isActive : true,
  };

  // Don't include id in payload for create/update
  return payload;
}

// Transform Frontend Account data to Backend format
function transformAccountToBackend(frontendData: any): any {
  const payload: any = {
    AccountName: frontendData.name,
    AccountEmail: frontendData.email,
    AccountPassword: frontendData.password,
  };

  // Convert role string to number
  if (frontendData.role) {
    if (frontendData.role === "Admin" || frontendData.role === 0) {
      payload.AccountRole = 0;
    } else if (frontendData.role === "Staff" || frontendData.role === 1) {
      payload.AccountRole = 1;
    } else if (frontendData.role === "Lecturer" || frontendData.role === 2) {
      payload.AccountRole = 2;
    }
  }

  if (frontendData.id) payload.AccountId = parseInt(frontendData.id);

  return payload;
}

// Accounts
export async function getAccounts() {
  const token = getTokenFromStorage();
  if (!token) {
    throw new Error("Authentication required. Please login first.");
  }
  const response = await fetch(`${API_BASE}/systemaccounts`, {
    headers: await getAuthHeader(token),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
  const body = await response.json();
  const data = unwrapResponse(body);
  // Transform array of accounts
  return Array.isArray(data) ? data.map(transformAccount) : [];
}

export async function createAccount(data: any) {
  const token = getTokenFromStorage();
  const backendData = transformAccountToBackend(data);
  const response = await fetch(`${API_BASE}/systemaccounts`, {
    method: "POST",
    headers: await getAuthHeader(token!),
    body: JSON.stringify(backendData),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
  return response.json();
}

export async function updateAccount(id: string, data: any) {
  const token = getTokenFromStorage();
  const backendData = transformAccountToBackend({ ...data, id });
  const response = await fetch(`${API_BASE}/systemaccounts/${id}`, {
    method: "PUT",
    headers: await getAuthHeader(token!),
    body: JSON.stringify(backendData),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
  return response.json();
}

export async function deleteAccount(id: string) {
  const token = getTokenFromStorage();
  const response = await fetch(`${API_BASE}/systemaccounts/${id}`, {
    method: "DELETE",
    headers: await getAuthHeader(token!),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
}

export async function deleteCategory(id: string) {
  const token = getTokenFromStorage();
  const response = await fetch(`${API_BASE}/categories/${id}`, {
    method: "DELETE",
    headers: await getAuthHeader(token!),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
}

// Categories
export async function getCategories() {
  const token = getTokenFromStorage();
  // Use /odata endpoint if no token, or regular endpoint with token
  const endpoint = token
    ? `${API_BASE}/categories`
    : `${API_BASE}/categories/odata`;
  const response = await fetch(endpoint, {
    headers: token ? await getAuthHeader(token) : {},
  });
  if (!response.ok) await parseApiError(response);

  const body = await response.json();
  const data = unwrapResponse(body);
  // Transform array of categories
  return Array.isArray(data) ? data.map(transformCategory) : [];
}

export async function createCategory(data: any) {
  const token = getTokenFromStorage();
  const backendData = transformCategoryToBackend(data);
  const response = await fetch(`${API_BASE}/categories`, {
    method: "POST",
    headers: await getAuthHeader(token!),
    body: JSON.stringify(backendData),
  });
  if (!response.ok) await parseApiError(response);
  return response.json();
}

export async function updateCategory(id: string, data: any) {
  const token = getTokenFromStorage();
  const backendData = transformCategoryToBackend({ ...data, id });
  const response = await fetch(`${API_BASE}/categories/${id}`, {
    method: "PUT",
    headers: await getAuthHeader(token!),
    body: JSON.stringify(backendData),
  });
  if (!response.ok) await parseApiError(response);
  return response.json();
}

// Tags
export async function getTags() {
  const token = getTokenFromStorage();
  // Use /odata endpoint if no token, or regular endpoint with token
  const endpoint = token ? `${API_BASE}/tags` : `${API_BASE}/tags/odata`;
  const response = await fetch(endpoint, {
    headers: token ? await getAuthHeader(token) : {},
  });
  if (!response.ok) await parseApiError(response);
  const body = await response.json();
  const data = unwrapResponse(body);
  // Transform array of tags
  return Array.isArray(data) ? data.map(transformTag) : [];
}

// News Articles
export async function getNewsArticles() {
  const token = getTokenFromStorage();
  // Use /odata endpoint if no token, or regular endpoint with token
  const endpoint = token
    ? `${API_BASE}/newsarticles`
    : `${API_BASE}/newsarticles/odata`;
  const response = await fetch(endpoint, {
    headers: token ? await getAuthHeader(token) : {},
  });
  if (!response.ok) await parseApiError(response);
  const body = await response.json();
  const data = unwrapResponse(body);
  // Transform array of articles
  return Array.isArray(data) ? data.map(transformArticle) : [];
}

export async function getNewsArticle(id: string) {
  const token = getTokenFromStorage();
  const response = await fetch(`${API_BASE}/newsarticles/${id}`, {
    headers: token ? await getAuthHeader(token) : {},
  });
  if (!response.ok) await parseApiError(response);
  const body = await response.json();
  const data = unwrapResponse(body);
  // Transform single article
  return transformArticle(data);
}

export async function createNewsArticle(data: any) {
  const token = getTokenFromStorage();
  const backendData = transformArticleToBackend(data);

  console.log("🔄 Transform article for creation:");
  console.log("📥 Frontend data:", data);
  console.log("📤 Backend data:", backendData);

  const response = await fetch(`${API_BASE}/newsarticles`, {
    method: "POST",
    headers: await getAuthHeader(token!),
    body: JSON.stringify(backendData),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
  // Handle response (may have body or be empty)
  const text = await response.text();
  return text ? JSON.parse(text) : { success: true };
}

export async function updateNewsArticle(id: string, data: any) {
  const token = getTokenFromStorage();
  const backendData = transformArticleToBackend({ ...data, id });

  console.log("🔄 Transform article for update:");
  console.log("📥 Frontend data:", data);
  console.log("📤 Backend data:", backendData);

  const response = await fetch(`${API_BASE}/newsarticles/${id}`, {
    method: "PUT",
    headers: await getAuthHeader(token!),
    body: JSON.stringify(backendData),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
  return response.json();
}

export async function deleteNewsArticle(id: string) {
  const token = getTokenFromStorage();
  const response = await fetch(`${API_BASE}/newsarticles/${id}`, {
    method: "DELETE",
    headers: await getAuthHeader(token!),
  });
  if (!response.ok) {
    await parseApiError(response);
  }
}
