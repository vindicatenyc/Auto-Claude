import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Tweet } from '@shared/types';
import { useCodeJourneyTweets } from '../hooks/useCodeJourneyTweets';
import { Send, Copy, RefreshCw, Trash2, Archive, Edit } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { TweetEditModal } from './TweetEditModal';
import { useCodeJourneyStore } from '@/stores/code-journey-store';

declare const window: Window & {
  electronAPI: any;
};

interface TweetActionsProps {
  tweet: Tweet;
}

/**
 * TweetActions Component
 *
 * Action buttons for a tweet (Post, Copy, Regenerate, Delete, Archive).
 * Available actions depend on tweet status.
 */
export const TweetActions: React.FC<TweetActionsProps> = ({ tweet }) => {
  const activeProjectId = useProjectStore((state) => state.activeProjectId);
  const {
    postTweet,
    copyToClipboard,
    regenerateTweet,
    deleteTweet,
    archiveTweet,
  } = useCodeJourneyTweets(activeProjectId || '');

  const [isPosting, setIsPosting] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handlePost = async () => {
    setIsPosting(true);
    try {
      await postTweet(tweet.id);
    } finally {
      setIsPosting(false);
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(tweet);
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      await regenerateTweet(tweet);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this tweet?')) {
      await deleteTweet(tweet.id);
    }
  };

  const handleArchive = async () => {
    await archiveTweet(tweet.id);
  };

  const handleSaveEdit = async (tweetId: string, newText: string) => {
    try {
      // Update UI first (optimistic update)
      const { updateTweet } = useCodeJourneyStore.getState();
      updateTweet(tweetId, { tweetText: newText });
      
      // Persist to disk
      const result = await window.electronAPI.updateTweetText(tweetId, newText);
      
      if (!result.success) {
        console.error('Failed to update tweet text:', result.error);
        // Could show a toast notification here
      }
    } catch (error) {
      console.error('Error saving tweet edit:', error);
    }
  };

  // Action buttons based on status
  const renderActions = () => {
    switch (tweet.status) {
      case 'draft':
        return (
          <>
            <Button
              variant="default"
              size="sm"
              onClick={handlePost}
              disabled={isPosting}
            >
              <Send className="mr-1 h-3 w-3" />
              Post
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              <Copy className="mr-1 h-3 w-3" />
              Copy
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit className="mr-1 h-3 w-3" />
              Edit
            </Button>
            <Button variant="outline" size="sm" onClick={handleRegenerate} disabled={isRegenerating}>
              <RefreshCw className="mr-1 h-3 w-3" />
              Regenerate
            </Button>
            <Button variant="outline" size="sm" onClick={handleDelete}>
              <Trash2 className="mr-1 h-3 w-3" />
              Delete
            </Button>
          </>
        );

      case 'copied':
        return (
          <>
            <Button
              variant="default"
              size="sm"
              onClick={handlePost}
              disabled={isPosting}
            >
              <Send className="mr-1 h-3 w-3" />
              Post
            </Button>
            <Button variant="outline" size="sm" onClick={handleRegenerate} disabled={isRegenerating}>
              <RefreshCw className="mr-1 h-3 w-3" />
              Regenerate
            </Button>
            <Button variant="outline" size="sm" onClick={handleArchive}>
              <Archive className="mr-1 h-3 w-3" />
              Archive
            </Button>
          </>
        );

      case 'posted':
        return (
          <>
            {tweet.tweetId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open(`https://twitter.com/i/web/status/${tweet.tweetId}`, '_blank')
                }
              >
                View on Twitter
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleArchive}>
              <Archive className="mr-1 h-3 w-3" />
              Archive
            </Button>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <div className="flex items-center justify-end gap-2">{renderActions()}</div>
      <TweetEditModal
        tweet={tweet}
        open={isEditing}
        onOpenChange={setIsEditing}
        onSave={handleSaveEdit}
      />
    </>
  );
};
