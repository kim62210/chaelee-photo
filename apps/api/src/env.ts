export type ApiEnv = {
  Bindings: {
    DB: D1Database;
    APP_ORIGIN: string;
    BETTER_AUTH_SECRET?: string;
    ADMIN_EMAIL?: string;
    ADMIN_INITIAL_PASSWORD?: string;
  };
};
