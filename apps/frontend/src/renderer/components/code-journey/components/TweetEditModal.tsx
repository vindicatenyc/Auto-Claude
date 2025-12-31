import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { Tweet } from '@shared/types';

interface TweetEditModalProps {
  tweet: Tweet;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (tweetId: string, newText: string) => Promise<void>;
}

/**
 * TweetEditModal Component
 *
 * Modal dialog for editing tweet text with character count validation.
 * Features:
 * - Auto-saves changes when modal closes
 * - Character count display (280 limit)
 * - Twitter Blue override checkbox for longer tweets
 */
export const TweetEditModal: React.FC<TweetEditModalProps> = ({
  tweet,
  open,
  onOpenChange,
  onSave,
}) => {
  const [editedText, setEditedText] = useState(tweet.tweetText);
  const [overrideLimit, setOverrideLimit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEditedText(tweet.tweetText);
    setOverrideLimit(tweet.tweetText.length > 280);
  }, [tweet.tweetText]);

  const charCount = editedText.length;
  const isOverLimit = charCount > 280 && !overrideLimit;

  const handleOpenChange = async (newOpen: boolean) => {
    if (!newOpen && editedText !== tweet.tweetText && !isOverLimit) {
      setIsSaving(true);
      try {
        await onSave(tweet.id, editedText);
      } finally {
        setIsSaving(false);
      }
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Tweet</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              placeholder="Write your tweet..."
              className="min-h-[120px] resize-none font-mono text-sm"
              disabled={isSaving}
            />

            <div className="flex items-center justify-between text-sm">
              <span
                className={`${
                  isOverLimit
                    ? 'font-semibold text-destructive'
                    : charCount > 260
                    ? 'text-yellow-600 dark:text-yellow-400'
                    : 'text-muted-foreground'
                }`}
              >
                {charCount}/280 characters
              </span>

              {charCount > 280 && (
                <span className="text-xs text-destructive">
                  {charCount - 280} over limit
                </span>
              )}
            </div>
          </div>

          {charCount > 280 && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="override-limit"
                checked={overrideLimit}
                onCheckedChange={(checked) => setOverrideLimit(checked === true)}
              />
              <Label
                htmlFor="override-limit"
                className="cursor-pointer text-sm font-normal"
              >
                I have Twitter Blue (override 280 character limit)
              </Label>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Changes save automatically when you close this dialog.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
