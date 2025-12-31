import React from 'react';
import type { Tweet } from '@shared/types';
import { TweetRow } from './TweetRow';

interface TweetTableProps {
  tweets: Tweet[];
  readonly?: boolean;
}

/**
 * TweetTable Component
 *
 * Displays a table of tweets with columns for date, task, tweet text, status, and actions.
 */
export const TweetTable: React.FC<TweetTableProps> = ({ tweets, readonly = false }) => {
  return (
    <div className="overflow-auto rounded-lg border border-border">
      <table className="w-full">
        <thead className="bg-muted/50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
            <th className="px-4 py-3 text-left text-sm font-semibold">Task</th>
            <th className="px-4 py-3 text-left text-sm font-semibold">Tweet</th>
            <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
            {!readonly && (
              <th className="px-4 py-3 text-right text-sm font-semibold">Actions</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tweets.map((tweet) => (
            <TweetRow key={tweet.id} tweet={tweet} readonly={readonly} />
          ))}
        </tbody>
      </table>
    </div>
  );
};
