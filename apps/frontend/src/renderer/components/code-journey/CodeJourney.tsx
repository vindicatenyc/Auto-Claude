import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCodeJourneyStore } from '@/stores/code-journey-store';
import { useCodeJourneyTweets } from './hooks/useCodeJourneyTweets';
import { TweetTable } from './components/TweetTable';
import { EmptyState } from './components/EmptyState';
import { Plus, Loader2 } from 'lucide-react';

interface CodeJourneyProps {
  projectId: string;
}

/**
 * CodeJourney Component
 *
 * Main component for the CodeJourney integration.
 * Displays tweets in active/archived tabs with actions for posting, copying, etc.
 */
export const CodeJourney: React.FC<CodeJourneyProps> = ({ projectId }) => {
  // Subscribe to tweets and isLoading from the store
  const tweets = useCodeJourneyStore((state) => state.tweets);
  const isLoading = useCodeJourneyStore((state) => state.isLoading);
  const { loadTweets, generateTweet, isConnected } = useCodeJourneyTweets(projectId);

  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');

  // Filter tweets in the component
  const activeTweets = tweets.filter((t) => t.status !== 'archived');
  const archivedTweets = tweets.filter((t) => t.status === 'archived');

  // Load tweets on mount
  useEffect(() => {
    loadTweets();
  }, [projectId, loadTweets]);

  const handleGenerateTweet = async () => {
    // Generate a tweet manually (without task context)
    // This will open a dialog to select a task or provide custom context
    // For now, we'll just trigger generation with a generic task ID
    await generateTweet('manual-generation', {
      taskName: 'Manual Tweet',
    });
  };

  return (
    <div className="flex h-full flex-col bg-background p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">CodeJourney</h2>
          <p className="text-sm text-muted-foreground">
            Share your coding progress on Twitter
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isConnected && (
            <span className="text-sm text-yellow-600 dark:text-yellow-400">
              Twitter not connected
            </span>
          )}
          <Button onClick={handleGenerateTweet} disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Generating...' : 'Generate Tweet'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as 'active' | 'archived')}
        className="flex-1"
      >
        <TabsList className="mb-4">
          <TabsTrigger value="active">
            Active ({activeTweets.length})
          </TabsTrigger>
          <TabsTrigger value="archived">
            Archived ({archivedTweets.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="flex-1 overflow-auto">
          {activeTweets.length === 0 ? (
            <EmptyState
              title="No active tweets"
              description="Generate your first tweet to share your coding progress"
              onAction={handleGenerateTweet}
              actionLabel="Generate Tweet"
            />
          ) : (
            <TweetTable tweets={activeTweets} readonly={false} />
          )}
        </TabsContent>

        <TabsContent value="archived" className="flex-1 overflow-auto">
          {archivedTweets.length === 0 ? (
            <EmptyState
              title="No archived tweets"
              description="Posted and copied tweets will appear here"
            />
          ) : (
            <TweetTable tweets={archivedTweets} readonly={true} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
