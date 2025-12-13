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
  artisan: number | null;
  artisan_name: string;
  artisan_username?: string;
  artisan_profile_picture?: string | null;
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
  const res = await fetch(`${API_BASE}${endpoint}`);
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
  role: 'admin' | 'artisan' | 'customer';
}

export interface ArtisanProfile {
  username: string;
  bio: string;
  profile_picture?: string | null;
  location: string;
  facebook_link: string;
  instagram_link: string;
  joined_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  role: 'artisan' | 'customer';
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
      const usernameError = Array.isArray(errorData.username) ? errorData.username[0] : errorData.username;
      if (usernameError.includes('already exists')) {
        throw new Error('Username already exists. Please choose a different username.');
      }
      throw new Error(`Username: ${usernameError}`);
    }
    if (errorData.email) {
      const emailError = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
      if (emailError.includes('already exists')) {
        throw new Error('Email already exists. Please use a different email address.');
      }
      throw new Error(`Email: ${emailError}`);
    }
    if (errorData.password) {
      throw new Error(`Password: ${Array.isArray(errorData.password) ? errorData.password[0] : errorData.password}`);
    }
    if (errorData.role) {
      throw new Error(`Role: ${Array.isArray(errorData.role) ? errorData.role[0] : errorData.role}`);
    }
    if (errorData.non_field_errors) {
      throw new Error(Array.isArray(errorData.non_field_errors) ? errorData.non_field_errors[0] : errorData.non_field_errors);
    }
    if (errorData.detail) {
      throw new Error(errorData.detail);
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

// Product creation with multipart form data
export const createProduct = async (formData: FormData): Promise<Product> => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_BASE}/api/products/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || errorData.message || 'Failed to create product');
  }

  return response.json();
};

export async function postCoCreate(data: FormData) {
  const res = await fetch(`${API_BASE}/api/co-create/`, {
    method: "POST",
    body: data,
  });
  if (!res.ok) throw new Error("Failed to submit idea");
  return res.json();
}

// Get co-create requests for the logged-in artisan
export async function getMyCoCreateRequests() {
  const res = await fetch(`${API_BASE}/api/co-create/?mine=true`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load requests");
  return res.json();
}

// Update co-create request status (accept/reject)
export async function updateCoCreateRequest(id: number, status: 'accepted' | 'rejected') {
  const res = await fetch(`${API_BASE}/api/co-create/${id}/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || error.message || "Failed to update request");
  }
  return res.json();
}

// Stories API
export const getStories = () => api<any>(`/api/stories/`);
export const getArtisanStories = (username: string) => api<any>(`/api/stories/?artisan=${encodeURIComponent(username)}`);
export async function postStory(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/stories/`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });
  if (!res.ok) {
    // Try to surface DRF error messages if available
    try {
      const data = await res.json();
      const detail = (data && (data.detail || data.error || data.message)) as string | undefined;
      throw new Error(detail || `Failed to post story (HTTP ${res.status})`);
    } catch (_) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Failed to post story (HTTP ${res.status})`);
    }
  }
  // On success DRF returns 201 + JSON object
  return res.json();
}

// Artisan profile API
export async function getMyArtisanProfile(): Promise<ArtisanProfile> {
  const res = await fetch(`${API_BASE}/api/artisan-profile/me/`, {
    headers: {
      ...getAuthHeaders(),
    },
  });
  if (!res.ok) throw new Error('Failed to load profile');
  return res.json();
}

export async function updateMyArtisanProfile(form: FormData): Promise<ArtisanProfile> {
  const res = await fetch(`${API_BASE}/api/artisan-profile/me/`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      // Note: do NOT set Content-Type for FormData
    } as any,
    body: form,
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return res.json();
}

// Get artisan profile by username
export async function getArtisanProfile(username: string): Promise<ArtisanProfile> {
  const res = await fetch(`${API_BASE}/api/artisan-profile/${username}/`);
  if (!res.ok) throw new Error('Failed to load artisan profile');
  return res.json();
}

// Get products by artisan username
export const getProductsByArtisan = (username: string) => 
  api<Product[]>(`/api/products/?artisan=${encodeURIComponent(username)}`);

// Helper function to get artisan profile picture URL
export function artisanProfileImageSrc(profile: ArtisanProfile): string {
  const placeholder = "/placeholder.svg";
  if (!profile.profile_picture) return placeholder;
  if (profile.profile_picture.startsWith("http://") || profile.profile_picture.startsWith("https://")) {
    return profile.profile_picture;
  }
  const normalized = profile.profile_picture.startsWith("/") ? profile.profile_picture : `/${profile.profile_picture}`;
  return `${API_BASE}${normalized}`;
}