export interface LoginRequest {
  studioId: string;
  email: string;
  password: string;
}

export interface SignupRequest {
  studioName: string;
  studioSlug: string;
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  userId: string;
  studioId: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
}

export interface SignupResponse {
  studioId: string;
  studioName: string;
  studioSlug: string;
  userId: string;
  email: string;
  name: string;
  message: string;
}

export interface CurrentUser {
  userId: string;
  studioId: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface Studio {
  id: string;
  name: string;
  slug: string;
  ownerId: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
