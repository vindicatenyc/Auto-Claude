/**
 * Token Refresh Service
 * Background service for refreshing OAuth tokens when they expire.
 * Spawns `claude setup-token` process and captures the new token from output.
 */

import * as pty from '@lydell/node-pty';
import type { IPty } from '@lydell/node-pty';
import type { BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../shared/constants';
import type { TokenRefreshEvent, TokenRefreshState, TokenRefreshStatus } from '../shared/types';
import { getClaudeProfileManager } from './claude-profile-manager';
import { extractOAuthToken, extractEmail } from './terminal/output-parser';

/**
 * Service state for tracking refresh operations
 */
interface RefreshOperation {
  profileId: string;
  process: IPty;
  outputBuffer: string;
  startedAt: number;
}

class TokenRefreshService {
  private currentOperation: RefreshOperation | null = null;
  private getMainWindow: () => BrowserWindow | null;

  constructor(getMainWindow: () => BrowserWindow | null) {
    this.getMainWindow = getMainWindow;
  }

  /**
   * Get current refresh status
   */
  getStatus(): TokenRefreshState {
    if (!this.currentOperation) {
      return { isRefreshing: false };
    }

    return {
      isRefreshing: true,
      profileId: this.currentOperation.profileId,
      lastAttempt: this.currentOperation.startedAt
    };
  }

  /**
   * Start token refresh for a profile
   * Spawns `claude setup-token` and captures the new token
   */
  async startRefresh(profileId: string): Promise<{ success: boolean; error?: string }> {
    // Cancel any existing operation first
    if (this.currentOperation) {
      this.cancelRefresh();
    }

    const profileManager = getClaudeProfileManager();
    const profile = profileManager.getProfile(profileId);

    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    console.log('[TokenRefreshService] Starting token refresh for profile:', profile.name);

    // Emit starting event
    this.emitProgress(profileId, 'refreshing');

    try {
      // Spawn claude setup-token using PTY for raw mode support
      // The Claude CLI uses Ink which requires raw mode stdin
      const proc = pty.spawn('claude', ['setup-token'], {
        name: 'xterm-256color',
        cols: 80,
        rows: 24,
        cwd: process.env.HOME || '/',
        env: {
          ...process.env,
          TERM: 'xterm-256color',
          COLORTERM: 'truecolor'
        }
      });

      this.currentOperation = {
        profileId,
        process: proc,
        outputBuffer: '',
        startedAt: Date.now()
      };

      console.log('[TokenRefreshService] Process spawned with PTY, PID:', proc.pid);

      // Capture output from PTY
      proc.onData((data: string) => {
        console.log('[TokenRefreshService] pty output:', data.substring(0, 200));
        this.handleOutput(data);
      });

      // Handle process exit
      proc.onExit(({ exitCode }) => {
        this.handleProcessExit(exitCode);
      });

      return { success: true };
    } catch (error) {
      console.error('[TokenRefreshService] Failed to start refresh:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.emitProgress(profileId, 'failed', errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Cancel ongoing refresh operation
   */
  cancelRefresh(): { success: boolean } {
    if (!this.currentOperation) {
      return { success: true };
    }

    const { profileId, process } = this.currentOperation;

    console.log('[TokenRefreshService] Cancelling refresh for profile:', profileId);

    try {
      // Kill the PTY process
      process.kill();

      // Emit cancelled event (treat as idle)
      this.emitProgress(profileId, 'idle');
    } catch (error) {
      console.error('[TokenRefreshService] Error cancelling refresh:', error);
    }

    this.currentOperation = null;
    return { success: true };
  }

  /**
   * Handle output from the setup-token process
   */
  private handleOutput(text: string): void {
    if (!this.currentOperation) return;

    // Accumulate output for token detection
    this.currentOperation.outputBuffer += text;

    // Try to extract token
    const token = extractOAuthToken(this.currentOperation.outputBuffer);
    if (token) {
      console.log('[TokenRefreshService] OAuth token detected, length:', token.length);

      // Extract email if available
      const email = extractEmail(this.currentOperation.outputBuffer);

      // Save token to profile
      const profileManager = getClaudeProfileManager();
      const success = profileManager.setProfileToken(
        this.currentOperation.profileId,
        token,
        email || undefined
      );

      if (success) {
        console.log('[TokenRefreshService] Token saved successfully');
        this.emitProgress(this.currentOperation.profileId, 'success', undefined, true);
      } else {
        console.error('[TokenRefreshService] Failed to save token');
        this.emitProgress(this.currentOperation.profileId, 'failed', 'Failed to save token');
      }
    }
  }

  /**
   * Handle process exit
   */
  private handleProcessExit(code: number | null): void {
    if (!this.currentOperation) return;

    const { profileId, outputBuffer } = this.currentOperation;

    console.log('[TokenRefreshService] Process exited with code:', code);

    // Check if we captured a token
    const tokenCaptured = extractOAuthToken(outputBuffer) !== null;

    if (code === 0 && tokenCaptured) {
      // Success - token was captured (already emitted in handleOutput)
      console.log('[TokenRefreshService] Refresh completed successfully');
    } else if (code === 0) {
      // Process succeeded but no token captured (user may have cancelled in browser)
      console.log('[TokenRefreshService] Process completed but no token captured');
      this.emitProgress(profileId, 'failed', 'No token captured - please complete the login in your browser');
    } else {
      // Process failed
      const error = code === null
        ? 'Process was terminated'
        : `Process exited with code ${code}`;
      console.error('[TokenRefreshService] Refresh failed:', error);
      this.emitProgress(profileId, 'failed', error);
    }

    this.currentOperation = null;
  }

  /**
   * Emit progress event to renderer
   */
  private emitProgress(
    profileId: string,
    status: TokenRefreshStatus,
    error?: string,
    newTokenCaptured?: boolean
  ): void {
    const event: TokenRefreshEvent = {
      profileId,
      status,
      error,
      newTokenCaptured,
      timestamp: Date.now()
    };

    const win = this.getMainWindow();
    if (win) {
      win.webContents.send(IPC_CHANNELS.TOKEN_REFRESH_PROGRESS, event);
    }
  }
}

// Singleton instance
let tokenRefreshService: TokenRefreshService | null = null;

/**
 * Initialize the token refresh service
 * Must be called once during app startup with the main window getter
 */
export function initializeTokenRefreshService(getMainWindow: () => BrowserWindow | null): void {
  tokenRefreshService = new TokenRefreshService(getMainWindow);
}

/**
 * Get the token refresh service instance
 */
export function getTokenRefreshService(): TokenRefreshService {
  if (!tokenRefreshService) {
    throw new Error('TokenRefreshService not initialized. Call initializeTokenRefreshService first.');
  }
  return tokenRefreshService;
}
