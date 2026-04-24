import { betterAuth } from 'better-auth';

export type AuthConfigInput = {
  baseUrl: string;
  secret: string;
};

export function createAuthConfig({ baseUrl, secret }: AuthConfigInput) {
  return betterAuth({
    baseURL: baseUrl,
    secret,
    emailAndPassword: {
      enabled: true,
    },
  });
}
