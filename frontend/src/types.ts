export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface UserFormData {
  username: string;
  email: string;
  fullName: string;
  password: string;
}
