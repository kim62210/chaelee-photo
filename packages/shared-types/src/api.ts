export type ApiError = {
  code: string;
  detail: string;
};

export type ApiEnvelope<TData> = {
  data: TData | null;
  error: ApiError | null;
};
