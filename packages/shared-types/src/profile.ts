export type UserProfile = {
  id: string;
  email: string;
  nickname: string;
  createdAt: string;
  lastLoginAt: string | null;
  status: 'pending' | 'active' | 'suspended';
};

export type UpdateProfileRequest = {
  nickname: string;
};
