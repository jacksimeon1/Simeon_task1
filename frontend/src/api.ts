import type { LoginResponse, User, UserFormData } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';
const TOKEN_KEY = 'auth_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
      else if (body?.errors) message = Object.values(body.errors).flat().join(' ');
      else if (body?.title) message = body.title;
    } catch {
      /* no body */
    }
    throw new ApiError(res.status, message);
  }

  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  getUsers: () => request<User[]>('/users'),

  createUser: (data: UserFormData) =>
    request<User>('/users', { method: 'POST', body: JSON.stringify(data) }),

  updateUser: (id: number, data: UserFormData) =>
    request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, password: data.password || null }),
    }),

  deleteUser: (id: number) => request<void>(`/users/${id}`, { method: 'DELETE' }),
};
