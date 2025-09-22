// src/lib/api.ts
export const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

// === Types that match your DRF serializers ===
export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: string;         // DRF DecimalField => string
  description: string;
  image_url: string;
  artisan_name: string;
  rating: string;        // DRF DecimalField => string
  in_stock: number;
  category: Category;
}

// === API functions ===
export const getCategories = () => api<Category[]>("/api/categories/");
export const getProducts = () => api<Product[]>("/api/products/");
export const getProduct = (id: string | number) =>
  api<Product>(`/api/products/${id}/`);

// src/lib/api.ts

export async function postJSON(endpoint: string, data: any) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || res.statusText);
  }

  // Try parsing JSON, fallback to empty object
  try {
    return await res.json();
  } catch {
    return {};
  }
}


export async function getJSON(endpoint: string) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE}${endpoint}`);
  if (!res.ok) {
    throw new Error(`Error ${res.status}`);
  }
  return res.json();
}

// Expert System Quiz API
export interface ExpertQuizAnswers {
  style: 'traditional' | 'modern';
  budget: 'low' | 'medium' | 'high';
  interest: 'fashion' | 'home' | 'art' | 'jewelry';
  eco_friendly: 'yes' | 'no';
  gift_purpose: 'yes' | 'no';
  artisan_support: 'yes' | 'no';
}

export interface ExpertQuizResponse {
  recommendations: ProductWithConfidence[];
  reasoning: string;
  confidence: number;
  rules_applied: string[];
  count: number;
}

export interface ProductWithConfidence extends Product {
  confidence: number;
}

export const postExpertQuiz = (answers: ExpertQuizAnswers, limit: number = 10): Promise<ExpertQuizResponse> => 
  postJSON('/api/quiz/get_recommendations/', { answers, limit });