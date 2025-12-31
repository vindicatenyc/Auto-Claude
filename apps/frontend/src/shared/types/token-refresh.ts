/**
 * Types for token refresh functionality
 */

export type TokenRefreshStatus = 'idle' | 'refreshing' | 'success' | 'failed';

export type AuthStatus = 'authenticated' | 'needs-auth' | 'refreshing' | 'error';

export type ConnectivityStatus = 'online' | 'offline' | 'checking';

export interface TokenRefreshEvent {
  profileId: string;
  status: TokenRefreshStatus;
  error?: string;
  newTokenCaptured?: boolean;
  timestamp: number;
}

export interface TokenRefreshState {
  isRefreshing: boolean;
  profileId?: string;
  lastAttempt?: number;
  lastError?: string;
}

export interface StatusMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  text: string;
  timestamp: number;
  action?: {
    label: string;
    channel: string;
  };
}

export interface StatusBarState {
  authStatus: AuthStatus;
  authMessage?: string;
  connectivity: ConnectivityStatus;
  tokenRefreshStatus: TokenRefreshStatus;
  tokenRefreshError?: string;
  messages: StatusMessage[];
}
