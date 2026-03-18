import type { CartResponse, FoodItem, Order, User } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data as T;
}

export async function register(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: User }> {
  return request("/auth/register", { method: "POST", body: payload });
}

export async function login(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: User }> {
  return request("/auth/login", { method: "POST", body: payload });
}

export async function getMenu(category?: string): Promise<FoodItem[]> {
  const search = category ? `?category=${encodeURIComponent(category)}` : "";
  return request(`/menu${search}`);
}

export async function getCategories(): Promise<string[]> {
  return request("/menu/categories");
}

export async function getCart(token: string): Promise<CartResponse> {
  return request("/cart", { token });
}

export async function addToCart(token: string, foodItemId: number, quantity: number): Promise<CartResponse> {
  return request("/cart", {
    method: "POST",
    token,
    body: { foodItemId, quantity }
  });
}

export async function updateCartItem(token: string, cartId: number, quantity: number): Promise<CartResponse> {
  return request(`/cart/${cartId}`, {
    method: "PATCH",
    token,
    body: { quantity }
  });
}

export async function removeCartItem(token: string, cartId: number): Promise<CartResponse> {
  return request(`/cart/${cartId}`, { method: "DELETE", token });
}

export async function placeOrder(token: string): Promise<{ message: string; order: Order; recommendations: FoodItem[] }> {
  return request("/orders", { method: "POST", token });
}

export async function getOrderHistory(token: string): Promise<Order[]> {
  return request("/orders/history", { token });
}

export async function getRecommendations(token: string): Promise<FoodItem[]> {
  return request("/orders/recommendations", { token });
}
