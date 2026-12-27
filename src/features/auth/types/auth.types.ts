export interface User {
  id: number;
  name: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  profileUrl?: string;
  isActive: boolean;
  roles: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  address: string;
}
