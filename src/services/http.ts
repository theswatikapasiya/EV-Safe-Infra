import { env } from '@/config/env';
import { tokenStore } from '@/services/auth/tokenStore';
import { ApiError, type ApiErrorPayload } from '@/types/api';

const DEFAULT_TIMEOUT_MS = 10_000;

export interface HttpRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  timeoutMs?: number;
  skipAuth?: boolean;
}

export function buildApiUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
  baseUrl: string = env.VITE_API_BASE_URL,
): string {
  const normalizedBase = baseUrl.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const {
    body,
    params,
    headers,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    skipAuth = false,
    signal: callerSignal,
    ...init
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  const timeoutHandle = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const token = skipAuth ? null : tokenStore.getAccessToken();

  let response: Response;
  try {
    response = await fetch(buildApiUrl(path, params), {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      ...init,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (timedOut) {
      throw new ApiError(
        `Request timed out after ${timeoutMs}ms`,
        408,
        'TIMEOUT_ERROR',
      );
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Request was cancelled.', 0, 'ABORTED');
    }

    throw new ApiError(
      'Unable to reach the EVSafeInfra API server. Please check that the backend is running.',
      0,
      'NETWORK_ERROR',
    );
  } finally {
    globalThis.clearTimeout(timeoutHandle);
    callerSignal?.removeEventListener('abort', onCallerAbort);
  }

  if (!response.ok) {
    let payload: ApiErrorPayload | undefined;
    try {
      payload = (await response.json()) as ApiErrorPayload;
    } catch {
      payload = undefined;
    }

    if (response.status === 401 && !skipAuth && token) {
      tokenStore.clearAccessToken();
      tokenStore.notifyUnauthorized();
    }

    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload?.code ?? 'HTTP_ERROR',
      payload?.details,
      payload?.request_id,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const httpClient = {
  get: <T>(path: string, options?: HttpRequestOptions) =>
    request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: HttpRequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: HttpRequestOptions) =>
    request<T>('PUT', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: HttpRequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T>(path: string, options?: HttpRequestOptions) =>
    request<T>('DELETE', path, options),
};
