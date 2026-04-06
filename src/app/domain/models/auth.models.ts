export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  password2: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
  username?: string;
  user_username?: string;
  email?: string;
  user_id?: number;
}

export interface RefreshPayload {
  refresh: string;
}