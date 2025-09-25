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
  image?: string | null;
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

// Helper to produce a proper image src from DRF fields
export function productImageSrc(product: Product): string {
  const placeholder = "/placeholder.svg";
  const src = product.image ?? product.image_url ?? "";
  if (!src) return placeholder;
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  // If backend returned a relative path like "/media/..." or "media/..."
  const normalized = src.startsWith("/") ? src : `/${src}`;
  return `${API_BASE}${normalized}`;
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

// === Authentication Types and Functions ===
export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

// Helper function to get auth headers
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Authentication API functions
export const loginUser = async (credentials: LoginCredentials): Promise<AuthTokens> => {
  const response = await fetch(`${API_BASE}/api/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (errorData.detail) {
      throw new Error(errorData.detail);
    }
    const text = await response.text().catch(() => '');
    throw new Error(text || response.statusText);
  }

  return response.json();
};

export const registerUser = async (data: RegisterData): Promise<{ message: string; user: AuthUser }> => {
  const response = await fetch(`${API_BASE}/api/register/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (errorData.username) {
      throw new Error(`Username: ${errorData.username[0]}`);
    }
    if (errorData.email) {
      throw new Error(`Email: ${errorData.email[0]}`);
    }
    if (errorData.password) {
      throw new Error(`Password: ${errorData.password[0]}`);
    }
    if (errorData.non_field_errors) {
      throw new Error(errorData.non_field_errors[0]);
    }
    const text = await response.text().catch(() => '');
    throw new Error(text || response.statusText);
  }

  return response.json();
};

export const getMe = async (): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE}/api/user/`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || response.statusText);
  }

  return response.json();
};

export const refreshToken = async (refresh: string): Promise<AuthTokens> => {
  const response = await fetch(`${API_BASE}/api/refresh/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || response.statusText);
  }

  return response.json();
};

export const logoutUser = async (refresh: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/api/logout/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || response.statusText);
  }
};

// Password reset functions
export const requestPasswordReset = async (email: string): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE}/api/password-reset/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.detail || 'Failed to send password reset email');
  }

  return response.json();
};

export const confirmPasswordReset = async (
  token: string, 
  uid: string, 
  newPassword: string, 
  newPasswordConfirm: string
): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE}/api/password-reset-confirm/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      token,
      uid,
      new_password: newPassword,
      new_password_confirm: newPasswordConfirm,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.detail || 'Failed to reset password');
  }

  return response.json();
};

// Email verification functions
export const verifyEmail = async (token: string, uid: string): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE}/api/verify-email/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token, uid }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.detail || 'Failed to verify email');
  }

  return response.json();
};

export const sendVerificationEmail = async (email: string): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE}/api/send-verification-email/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.detail || 'Failed to send verification email');
  }

  return response.json();
};