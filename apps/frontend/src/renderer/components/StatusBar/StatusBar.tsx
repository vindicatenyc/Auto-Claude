/**
 * Status Bar - Fixed footer showing application status
 *
 * Displays:
 * - Auth status indicator (Connected | Refreshing | Needs Auth)
 * - Network connectivity indicator (Online | Offline)
 * - System messages with optional actions
 * - Token refresh click-to-action
 */

import React, { useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStatusStore, initializeConnectivityMonitoring } from '../../stores/status-store';
import { StatusIndicator } from './StatusIndicator';
import { StatusMessages } from './StatusMessages';
import type { AuthStatus } from '../../../shared/types';

// Map auth status to indicator variant
const authStatusConfig: Record<AuthStatus, { label: string; variant: 'success' | 'warning' | 'error' | 'info' }> = {
  authenticated: { label: 'Connected', variant: 'success' },
  refreshing: { label: 'Refreshing...', variant: 'info' },
  'needs-auth': { label: 'Needs Auth', variant: 'warning' },
  error: { label: 'Auth Error', variant: 'error' }
};

export function StatusBar() {
  const {
    authStatus,
    connectivity,
    tokenRefreshStatus,
    messages,
    removeMessage,
    setTokenRefreshStatus
  } = useStatusStore();

  // Initialize connectivity monitoring on mount
  useEffect(() => {
    const cleanup = initializeConnectivityMonitoring();
    return cleanup;
  }, []);

  // Subscribe to token refresh events from main process
  useEffect(() => {
    const cleanup = window.electronAPI.onTokenRefreshProgress((event) => {
      setTokenRefreshStatus(event.status, event.error);
    });

    return () => {
      cleanup();
    };
  }, [setTokenRefreshStatus]);

  // Handle token refresh action
  const handleTokenRefresh = useCallback(async () => {
    if (tokenRefreshStatus === 'refreshing') {
      return; // Already refreshing
    }

    try {
      // Get active profile
      const profilesResult = await window.electronAPI.getClaudeProfiles();
      if (!profilesResult.success || !profilesResult.data) {
        console.error('[StatusBar] Failed to get profiles');
        return;
      }

      const { profiles, activeProfileId } = profilesResult.data;
      const activeProfile = profiles.find(p => p.id === activeProfileId);
      if (!activeProfile) {
        console.error('[StatusBar] No active profile found');
        return;
      }

      // Start token refresh
      const result = await window.electronAPI.startTokenRefresh(activeProfile.id);
      if (!result.success) {
        console.error('[StatusBar] Failed to start token refresh:', result.error);
      }
    } catch (error) {
      console.error('[StatusBar] Token refresh error:', error);
    }
  }, [tokenRefreshStatus]);

  // Handle message action clicks
  const handleMessageAction = useCallback((channel: string) => {
    if (channel === 'token:refreshStart') {
      handleTokenRefresh();
    }
  }, [handleTokenRefresh]);

  const authConfig = authStatusConfig[authStatus];
  const isRefreshing = tokenRefreshStatus === 'refreshing';
  const needsAuth = authStatus === 'needs-auth' || authStatus === 'error';

  return (
    <footer className="h-8 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center h-full px-3 gap-3">
        {/* Auth Status */}
        <StatusIndicator
          label={authConfig.label}
          variant={authConfig.variant}
          pulse={isRefreshing}
          onClick={needsAuth ? handleTokenRefresh : undefined}
        />

        {/* Separator */}
        <div className="w-px h-4 bg-border" />

        {/* Connectivity Status */}
        <StatusIndicator
          label={connectivity === 'online' ? 'Online' : 'Offline'}
          variant={connectivity === 'online' ? 'success' : 'error'}
        />

        {/* Separator */}
        <div className="w-px h-4 bg-border" />

        {/* Messages Area - takes remaining space */}
        <div className="flex-1 min-w-0">
          <StatusMessages
            messages={messages}
            onDismiss={removeMessage}
            onAction={handleMessageAction}
          />
        </div>

        {/* Token Refresh Button (when needed) */}
        {needsAuth && (
          <button
            onClick={handleTokenRefresh}
            disabled={isRefreshing}
            className={cn(
              'flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium',
              'bg-primary text-primary-foreground',
              'hover:bg-primary/90 transition-colors',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            type="button"
          >
            <RefreshCw className={cn('h-3 w-3', isRefreshing && 'animate-spin')} />
            {isRefreshing ? 'Refreshing...' : 'Refresh Token'}
          </button>
        )}
      </div>
    </footer>
  );
}
