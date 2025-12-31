/**
 * Status Messages - System message display in the status bar
 *
 * Shows the most recent system message with optional action button.
 * Messages auto-dismiss based on type (info/success after 5s).
 */

import React from 'react';
import { X, AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StatusMessage } from '../../../shared/types';

interface StatusMessagesProps {
  messages: StatusMessage[];
  onDismiss: (id: string) => void;
  onAction?: (channel: string) => void;
}

const messageIcons: Record<StatusMessage['type'], React.ElementType> = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle
};

const messageStyles: Record<StatusMessage['type'], string> = {
  info: 'text-blue-600 dark:text-blue-400',
  success: 'text-green-600 dark:text-green-400',
  warning: 'text-yellow-600 dark:text-yellow-400',
  error: 'text-red-600 dark:text-red-400'
};

export function StatusMessages({ messages, onDismiss, onAction }: StatusMessagesProps) {
  // Show the most recent message
  const latestMessage = messages[messages.length - 1];

  if (!latestMessage) {
    return null;
  }

  const Icon = messageIcons[latestMessage.type];
  const colorClass = messageStyles[latestMessage.type];

  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <Icon className={cn('h-3.5 w-3.5 flex-shrink-0', colorClass)} />
      <span className={cn('text-xs truncate', colorClass)}>
        {latestMessage.text}
      </span>

      {latestMessage.action && onAction && (
        <button
          onClick={() => onAction(latestMessage.action!.channel)}
          className={cn(
            'text-xs font-medium px-2 py-0.5 rounded',
            'bg-primary/10 hover:bg-primary/20 text-primary',
            'transition-colors'
          )}
          type="button"
        >
          {latestMessage.action.label}
        </button>
      )}

      <button
        onClick={() => onDismiss(latestMessage.id)}
        className="text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
        aria-label="Dismiss message"
        type="button"
      >
        <X className="h-3 w-3" />
      </button>

      {/* Message count badge if multiple messages */}
      {messages.length > 1 && (
        <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
          +{messages.length - 1}
        </span>
      )}
    </div>
  );
}
