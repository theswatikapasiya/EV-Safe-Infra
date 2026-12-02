import { httpClient } from '@/services/http';
import type { BackendHealthResponse } from '@/types/api';

export const healthService = {
  checkApiHealth(signal?: AbortSignal): Promise<BackendHealthResponse> {
    return httpClient.get<BackendHealthResponse>('/health', { signal });
  },
};

