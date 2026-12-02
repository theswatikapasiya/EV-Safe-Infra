export interface ApiErrorPayload {
  code?: string;
  message: string;
  details?: Record<string, unknown>;
  request_id?: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;
  public readonly requestId?: string;

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    details?: Record<string, unknown>,
    requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export interface ApiSuccessResponse<T> {
  status: 'success';
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export type BackendDependencyState = 'connected' | 'unavailable';

export interface BackendHealthResponse {
  status: 'ok';
  api_version?: 'v1';
  environment: string;
  checks: {
    database: BackendDependencyState;
    redis: BackendDependencyState;
  };
}
