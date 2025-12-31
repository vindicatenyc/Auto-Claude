/**
 * Status Store
 *
 * Zustand store for managing application-wide status information
 * displayed in the status bar: auth status, connectivity, token refresh, and messages.
 */

import { create } from 'zustand';
import type {
  AuthStatus,
  ConnectivityStatus,
  TokenRefreshStatus,
  StatusMessage,
  StatusBarState
} from '../../shared/types';

interface StatusState extends StatusBarState {
  // Actions
  setAuthStatus: (status: AuthStatus, message?: string) => void;
  setConnectivity: (status: ConnectivityStatus) => void;
  setTokenRefreshStatus: (status: TokenRefreshStatus, error?: string) => void;
  addMessage: (message: Omit<StatusMessage, 'id' | 'timestamp'>) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;
}

// Generate unique IDs for messages
let messageIdCounter = 0;
const generateMessageId = (): string => `msg-${Date.now()}-${++messageIdCounter}`;

export const useStatusStore = create<StatusState>((set, get) => ({
  // Initial state
  authStatus: 'authenticated',
  authMessage: undefined,
  connectivity: 'online',
  tokenRefreshStatus: 'idle',
  tokenRefreshError: undefined,
  messages: [],

  setAuthStatus: (status: AuthStatus, message?: string) => {
    set({
      authStatus: status,
      authMessage: message
    });

    // Auto-add a message for important auth state changes
    if (status === 'needs-auth') {
      get().addMessage({
        type: 'warning',
        text: message || 'Authentication required - Click to refresh token',
        action: {
          label: 'Refresh',
          channel: 'token:refreshStart'
        }
      });
    } else if (status === 'error') {
      get().addMessage({
        type: 'error',
        text: message || 'Authentication error'
      });
    }
  },

  setConnectivity: (status: ConnectivityStatus) => {
    const prev = get().connectivity;
    set({ connectivity: status });

    // Add message when going offline
    if (prev !== 'offline' && status === 'offline') {
      get().addMessage({
        type: 'warning',
        text: 'Network connection lost'
      });
    } else if (prev === 'offline' && status === 'online') {
      get().addMessage({
        type: 'success',
        text: 'Network connection restored'
      });
    }
  },

  setTokenRefreshStatus: (status: TokenRefreshStatus, error?: string) => {
    set({
      tokenRefreshStatus: status,
      tokenRefreshError: error
    });

    // Update auth status based on token refresh result
    if (status === 'refreshing') {
      set({ authStatus: 'refreshing', authMessage: 'Refreshing token...' });
    } else if (status === 'success') {
      set({ authStatus: 'authenticated', authMessage: undefined });
      // Clear any existing auth-related warning/error messages
      set((state) => ({
        messages: state.messages.filter(
          (m) => !(m.action?.channel === 'token:refreshStart' ||
                   m.text.toLowerCase().includes('token') ||
                   m.text.toLowerCase().includes('authentication'))
        )
      }));
      get().addMessage({
        type: 'success',
        text: 'Token refreshed successfully'
      });
    } else if (status === 'failed') {
      set({ authStatus: 'error', authMessage: error });
      get().addMessage({
        type: 'error',
        text: error || 'Token refresh failed'
      });
    }
  },

  addMessage: (message: Omit<StatusMessage, 'id' | 'timestamp'>) => {
    const newMessage: StatusMessage = {
      ...message,
      id: generateMessageId(),
      timestamp: Date.now()
    };

    set((state) => ({
      messages: [...state.messages.slice(-9), newMessage] // Keep last 10 messages
    }));

    // Auto-remove info and success messages after 5 seconds
    if (message.type === 'info' || message.type === 'success') {
      setTimeout(() => {
        get().removeMessage(newMessage.id);
      }, 5000);
    }
  },

  removeMessage: (id: string) => {
    set((state) => ({
      messages: state.messages.filter((m) => m.id !== id)
    }));
  },

  clearMessages: () => {
    set({ messages: [] });
  }
}));

/**
 * Initialize connectivity monitoring
 * Call this once when the app starts to track online/offline status
 */
export function initializeConnectivityMonitoring(): () => void {
  const handleOnline = () => {
    useStatusStore.getState().setConnectivity('online');
  };

  const handleOffline = () => {
    useStatusStore.getState().setConnectivity('offline');
  };

  // Set initial state
  useStatusStore.getState().setConnectivity(navigator.onLine ? 'online' : 'offline');

  // Listen for changes
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}
