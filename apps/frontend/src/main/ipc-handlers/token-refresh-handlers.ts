/**
 * Token Refresh IPC Handlers
 *
 * Handles IPC communication for OAuth token refresh operations.
 * Provides controls for starting/canceling token refresh and getting status.
 */

import { ipcMain } from 'electron';
import type { BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../../shared/constants';
import type { IPCResult, TokenRefreshState } from '../../shared/types';
import {
  initializeTokenRefreshService,
  getTokenRefreshService
} from '../token-refresh-service';

/**
 * Register all token-refresh-related IPC handlers
 */
export function registerTokenRefreshHandlers(
  getMainWindow: () => BrowserWindow | null
): void {
  console.warn('[IPC] Registering token refresh handlers');

  // Initialize the token refresh service with window getter
  initializeTokenRefreshService(getMainWindow);

  // ============================================
  // Token Refresh Operations
  // ============================================

  /**
   * TOKEN_REFRESH_START: Start token refresh for a profile
   * Spawns `claude setup-token` and captures the new token
   */
  ipcMain.handle(
    IPC_CHANNELS.TOKEN_REFRESH_START,
    async (_, profileId: string): Promise<IPCResult> => {
      try {
        const service = getTokenRefreshService();
        const result = await service.startRefresh(profileId);

        if (result.success) {
          return { success: true };
        } else {
          return {
            success: false,
            error: result.error || 'Failed to start token refresh'
          };
        }
      } catch (error) {
        console.error('[token-refresh-handlers] Start refresh failed:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Failed to start token refresh'
        };
      }
    }
  );

  /**
   * TOKEN_REFRESH_CANCEL: Cancel ongoing token refresh
   */
  ipcMain.handle(
    IPC_CHANNELS.TOKEN_REFRESH_CANCEL,
    async (): Promise<IPCResult> => {
      try {
        const service = getTokenRefreshService();
        const result = service.cancelRefresh();
        return { success: result.success };
      } catch (error) {
        console.error('[token-refresh-handlers] Cancel refresh failed:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Failed to cancel token refresh'
        };
      }
    }
  );

  /**
   * TOKEN_REFRESH_STATUS: Get current token refresh status
   */
  ipcMain.handle(
    IPC_CHANNELS.TOKEN_REFRESH_STATUS,
    async (): Promise<IPCResult<TokenRefreshState>> => {
      try {
        const service = getTokenRefreshService();
        const status = service.getStatus();
        return { success: true, data: status };
      } catch (error) {
        console.error('[token-refresh-handlers] Get status failed:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Failed to get token refresh status'
        };
      }
    }
  );

  console.warn('[IPC] Token refresh handlers registered successfully');
}
