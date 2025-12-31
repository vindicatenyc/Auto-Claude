import { create } from 'zustand';
import type { Tweet, TweetStatus } from '../../shared/types';

interface CodeJourneyState {
  // Data
  tweets: Tweet[];
  selectedTweetId: string | null;

  // UI State
  isLoading: boolean;
  error: string | null;
  twitterConnected: boolean;

  // Actions
  setTweets: (tweets: Tweet[]) => void;
  addTweet: (tweet: Tweet) => void;
  updateTweet: (id: string, updates: Partial<Tweet>) => void;
  deleteTweet: (id: string) => void;
  selectTweet: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTwitterConnected: (connected: boolean) => void;
  clearTweets: () => void;

  // Selectors
  getSelectedTweet: () => Tweet | null;
  getActiveTweets: () => Tweet[];
  getArchivedTweets: () => Tweet[];
  getDraftTweets: () => Tweet[];
  getPostedTweets: () => Tweet[];
  getCopiedTweets: () => Tweet[];
}

export const useCodeJourneyStore = create<CodeJourneyState>((set, get) => ({
  // Initial state
  tweets: [],
  selectedTweetId: null,
  isLoading: false,
  error: null,
  twitterConnected: false,

  // Actions
  setTweets: (tweets) => set({ tweets, error: null }),

  addTweet: (tweet) =>
    set((state) => ({
      tweets: [tweet, ...state.tweets.filter((t) => t.id !== tweet.id)],
    })),

  updateTweet: (id, updates) =>
    set((state) => ({
      tweets: state.tweets.map((tweet) =>
        tweet.id === id ? { ...tweet, ...updates } : tweet
      ),
    })),

  deleteTweet: (id) =>
    set((state) => ({
      tweets: state.tweets.filter((tweet) => tweet.id !== id),
      selectedTweetId: state.selectedTweetId === id ? null : state.selectedTweetId,
    })),

  selectTweet: (selectedTweetId) => set({ selectedTweetId }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),

  setTwitterConnected: (twitterConnected) => set({ twitterConnected }),

  clearTweets: () =>
    set({
      tweets: [],
      selectedTweetId: null,
      error: null,
    }),

  // Selectors
  getSelectedTweet: () => {
    const { tweets, selectedTweetId } = get();
    return tweets.find((t) => t.id === selectedTweetId) || null;
  },

  getActiveTweets: () => {
    const { tweets } = get();
    return tweets.filter((t) => t.status !== 'archived');
  },

  getArchivedTweets: () => {
    const { tweets } = get();
    return tweets.filter((t) => t.status === 'archived');
  },

  getDraftTweets: () => {
    const { tweets } = get();
    return tweets.filter((t) => t.status === 'draft');
  },

  getPostedTweets: () => {
    const { tweets } = get();
    return tweets.filter((t) => t.status === 'posted');
  },

  getCopiedTweets: () => {
    const { tweets } = get();
    return tweets.filter((t) => t.status === 'copied');
  },
}));
