import type { ApiEnvelope } from '@chaelee/shared-types';
import type { Context, Next } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

export class ApiError extends Error {
  constructor(
    public readonly status: ContentfulStatusCode,
    public readonly code: string,
    public readonly detail: string,
  ) {
    super(detail);
  }
}

export function successEnvelope<TData>(data: TData): ApiEnvelope<TData> {
  return { data, error: null };
}

export function errorEnvelope(
  code: string,
  detail: string,
): ApiEnvelope<never> {
  return {
    data: null,
    error: { code, detail },
  };
}

export async function withErrorEnvelope(context: Context, next: Next) {
  try {
    return await next();
  } catch (error) {
    if (error instanceof ApiError) {
      return context.json(
        errorEnvelope(error.code, error.detail),
        error.status,
      );
    }

    return context.json(
      errorEnvelope('internal_error', 'Unexpected server error'),
      500,
    );
  }
}
