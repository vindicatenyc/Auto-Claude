import { IPC_CHANNELS } from '../../shared/constants';
import type {
  TokenRefreshEvent,
  TokenRefreshState,
  IPCResult
} from '../../shared/types';
import { createIpcListener, invokeIpc, IpcListenerCleanup } from './modules/ipc-utils';

/**
 * Token Refresh API operations
 * Handles OAuth token refresh when tokens expire
 */
export interface TokenRefreshAPI {
  // Operations
  startTokenRefresh: (profileId: string) => Promise<IPCResult>;
  cancelTokenRefresh: () => Promise<IPCResult>;
  getTokenRefreshStatus: () => Promise<IPCResult<TokenRefreshState>>;

  // Event Listeners
  onTokenRefreshProgress: (
    callback: (event: TokenRefreshEvent) => void
  ) => IpcListenerCleanup;
}

/**
 * Creates the Token Refresh API implementation
 */
export const createTokenRefreshAPI = (): TokenRefreshAPI => ({
  // Operations
  startTokenRefresh: (profileId: string): Promise<IPCResult> =>
    invokeIpc(IPC_CHANNELS.TOKEN_REFRESH_START, profileId),

  cancelTokenRefresh: (): Promise<IPCResult> =>
    invokeIpc(IPC_CHANNELS.TOKEN_REFRESH_CANCEL),

  getTokenRefreshStatus: (): Promise<IPCResult<TokenRefreshState>> =>
    invokeIpc(IPC_CHANNELS.TOKEN_REFRESH_STATUS),

  // Event Listeners
  onTokenRefreshProgress: (
    callback: (event: TokenRefreshEvent) => void
  ): IpcListenerCleanup =>
    createIpcListener(IPC_CHANNELS.TOKEN_REFRESH_PROGRESS, callback)
});
