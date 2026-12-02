import { httpClient } from '@/services/http';
import { tokenStore } from '@/services/auth/tokenStore';

export type UserRole = 'EV_OWNER' | 'STATION_OPERATOR' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DISABLED';

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  acceptTerms: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AuthDemoResponse {
  mode: 'demo';
  title: string;
  message: string;
}

interface BackendUserDto {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

interface BackendAuthTokenDto {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: BackendUserDto;
}

function mapUser(dto: BackendUserDto): AuthUserSummary {
  return {
    id: dto.id,
    fullName: dto.full_name,
    email: dto.email,
    role: dto.role,
    accountStatus: dto.account_status,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthUserSummary> {
    const response = await httpClient.post<BackendAuthTokenDto>(
      '/auth/login',
      {
        email: payload.email,
        password: payload.password,
      },
      { skipAuth: true },
    );

    tokenStore.setAccessToken(response.access_token);
    return mapUser(response.user);
  },

  async register(payload: RegisterRequest): Promise<AuthUserSummary> {
    const response = await httpClient.post<BackendAuthTokenDto>(
      '/auth/register',
      {
        full_name: payload.fullName,
        email: payload.email,
        password: payload.password,
      },
      { skipAuth: true },
    );

    tokenStore.setAccessToken(response.access_token);
    return mapUser(response.user);
  },

  async getCurrentUser(): Promise<AuthUserSummary> {
    const dto = await httpClient.get<BackendUserDto>('/auth/me');
    return mapUser(dto);
  },

  async logout(): Promise<void> {
    const token = tokenStore.getAccessToken();
    try {
      if (token) {
        await httpClient.post('/auth/logout');
      }
    } catch {
      // Ignore network/expired errors during local sign-out
    } finally {
      tokenStore.clearAccessToken();
    }
  },

  async requestPasswordReset(
    payload: ForgotPasswordRequest,
  ): Promise<AuthDemoResponse> {
    return {
      mode: 'demo',
      title: 'Password Reset Notice',
      message: `Email delivery for ${payload.email} is not configured in this local environment.`,
    };
  },
};
