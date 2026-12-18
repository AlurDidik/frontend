export type ApiError = ErrorBody;

export function isApiError(value: unknown): value is { error: ApiError } {
  return typeof value === 'object' && value !== null && 'error' in value
}

export interface ErrorDetail {
  field: string;
  issue: string;
}

export interface ErrorDetailSchema {
  field: string;
  issue: string;
}

export interface ErrorBody {
  code: string;
  details?: ErrorDetail[] | null;
  message: string;
  retry_after_seconds?: number | null;
  timestamp?: string | null;
  trace_id?: string | null;
}

export interface AppErrorBodySchema {
  code: string;
  details?: ErrorDetailSchema[] | null;
  message: string;
  retry_after_seconds?: number | null;
  timestamp?: string | null;
  trace_id?: string | null;
}

export interface ErrorResponse {
  error: ErrorBody;
}

export interface AppError {
  error: AppErrorBodySchema;
}

export interface MessageResponse {
  message: string;
}

export interface PaginationLinks {
  self: string;
  next?: string | null;
  prev?: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  _links?: PaginationLinks;
}
