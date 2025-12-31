import React, { useState } from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Tweet } from '@shared/types';
import { TweetActions } from './TweetActions';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';

interface TweetRowProps {
  tweet: Tweet;
  readonly?: boolean;
}

/**
 * TweetRow Component
 *
 * Displays a single tweet row in the table with expandable text.
 * Click on the tweet text to expand/collapse the full content.
 */
export const TweetRow: React.FC<TweetRowProps> = ({ tweet, readonly = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const statusColors: Record<Tweet['status'], string> = {
    draft: 'bg-gray-500',
    copied: 'bg-blue-500',
    posted: 'bg-green-500',
    archived: 'bg-gray-400',
  };

  const statusLabels: Record<Tweet['status'], string> = {
    draft: 'Draft',
    copied: 'Copied',
    posted: 'Posted',
    archived: 'Archived',
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} asChild>
      <tr className="hover:bg-muted/30">
        <td className="px-4 py-3 text-sm">
          {format(new Date(tweet.generatedAt), 'MMM d, yyyy')}
        </td>
        <td className="px-4 py-3 text-sm font-medium">{tweet.taskName}</td>
        <td className="px-4 py-3 text-sm">
          <CollapsibleTrigger asChild>
            <div className="flex cursor-pointer items-start gap-2">
              <div className="flex-1">
                {isOpen ? (
                  <p className="max-w-lg whitespace-pre-wrap text-muted-foreground">
                    {tweet.tweetText}
                  </p>
                ) : (
                  <p className="line-clamp-2 max-w-lg text-muted-foreground">
                    {tweet.tweetText}
                  </p>
                )}
              </div>
              {isOpen ? (
                <ChevronUp className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              )}
            </div>
          </CollapsibleTrigger>
        </td>
        <td className="px-4 py-3">
          <Badge className={statusColors[tweet.status]}>
            {statusLabels[tweet.status]}
          </Badge>
        </td>
        {!readonly && (
          <td className="px-4 py-3">
            <TweetActions tweet={tweet} />
          </td>
        )}
      </tr>
    </Collapsible>
  );
};
