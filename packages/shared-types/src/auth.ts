export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type SignupRequest = {
  email: string;
  password: string;
  nickname: string;
  inviteCode: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  email: string;
  nickname: string;
  status: 'pending' | 'active' | 'suspended';
  role: 'admin' | 'user';
};

export type AuthResponse = {
  user: AuthUser;
  tokens: AuthTokens;
};
