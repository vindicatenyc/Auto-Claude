/**
 * CodeJourney Types
 *
 * Type definitions for the CodeJourney integration,
 * which generates and posts tweets about development progress.
 */

/**
 * Tweet status lifecycle:
 * draft -> copied/posted -> archived
 */
export type TweetStatus = 'draft' | 'copied' | 'posted' | 'archived';

/**
 * Source of tweet generation
 */
export type TweetGenerationSource = 'auto' | 'manual';

/**
 * Context provided for tweet generation
 */
export interface TweetContext {
  taskId: string;
  taskName: string;
  taskSpec?: string;
  gitDiff?: string;
  completedFeatures?: string[];
}

/**
 * Tweet metadata
 */
export interface TweetMetadata {
  generationSource?: TweetGenerationSource;
  taskDiff?: string;
  regenerationCount?: number;
}

/**
 * Tweet object
 */
export interface Tweet {
  id: string;
  taskId: string;
  taskName: string;
  generatedAt: Date;
  tweetText: string;
  status: TweetStatus;
  postedAt?: Date;
  tweetId?: string; // Twitter API tweet ID
  metadata?: TweetMetadata;
}

/**
 * Result of posting a tweet
 */
export interface PostTweetResult {
  success: boolean;
  tweetId?: string;
  tweet?: Tweet;
  error?: string;
}

/**
 * Configuration for CodeJourney
 */
export interface CodeJourneyConfig {
  enabled: boolean;
  autoGenerate: boolean;
  maxTweetsPerHour: number;
  agentPath?: string;
}
