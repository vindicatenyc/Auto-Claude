import { EventEmitter } from 'events';
import { ChildProcess, spawn } from 'child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config as dotenvConfig } from 'dotenv';
import type { Tweet, TweetContext, TweetStatus, PostTweetResult } from '../shared/types/code-journey';

interface IPCMessage {
  type: string;
  id: string;
  [key: string]: any;
}

/**
 * CodeJourneyService
 *
 * Manages the CodeJourney agent as a child process and handles
 * tweet generation, posting, and persistence.
 *
 * Events:
 * - 'ready': CodeJourney agent is ready
 * - 'tweet-generated': New tweet generated (taskId, tweet)
 * - 'tweet-posted': Tweet posted to Twitter (tweetId, twitterTweetId)
 * - 'error': Error occurred (error)
 */
export class CodeJourneyService extends EventEmitter {
  private agentProcess: ChildProcess | null = null;
  private projectPath: string | null = null;
  private tweetsDir: string | null = null;
  private pendingRequests: Map<string, { resolve: (value: any) => void; reject: (error: any) => void }> = new Map();
  private isReady = false;
  private initializationInProgress = false;
  private currentInitPromise: Promise<void> | null = null;

  /**
   * Initialize the CodeJourney service for a project
   */
  async initialize(projectPath: string): Promise<void> {
    // If already initialized for this project and ready, skip
    if (this.agentProcess && this.projectPath === projectPath && this.isReady) {
      console.log('[CodeJourney] Already initialized for this project, skipping restart');
      return;
    }

    // If initialization is in progress for the same project, wait for it
    if (this.initializationInProgress && this.projectPath === projectPath && this.currentInitPromise) {
      console.log('[CodeJourney] Initialization already in progress, waiting...');
      return this.currentInitPromise;
    }

    // If we have a different project or initialization in progress, wait for shutdown
    if (this.agentProcess || this.initializationInProgress) {
      console.log('[CodeJourney] Shutting down previous agent...');
      this.initializationInProgress = false;
      this.currentInitPromise = null;
      await this.shutdown();
    }

    // Mark initialization as in progress
    this.initializationInProgress = true;
    this.projectPath = projectPath;

    // Create promise for this initialization
    this.currentInitPromise = (async () => {
      try {
        this.tweetsDir = path.join(projectPath, '.auto-claude', 'tweets');

        // Ensure tweets directory exists
        if (!existsSync(this.tweetsDir)) {
          mkdirSync(this.tweetsDir, { recursive: true });
        }

        // Start CodeJourney agent process
        console.log('[CodeJourney] Starting agent for project:', projectPath);
        await this.startAgentProcess();
      } finally {
        this.initializationInProgress = false;
      }
    })();

    return this.currentInitPromise;
  }

  /**
   * Start the CodeJourney agent as a child process
   */
  private async startAgentProcess(): Promise<void> {
    // Path to CodeJourney agent (bundled with Auto-Claude or external)
    const codeJourneyPath = process.env.CODE_JOURNEY_AGENT_PATH ||
      path.join(__dirname, '..', '..', '..', '..', 'code-journey-agent');

    console.log('[CodeJourney] Starting agent from path:', codeJourneyPath);
    console.log('[CodeJourney] CODE_JOURNEY_AGENT_PATH env var:', process.env.CODE_JOURNEY_AGENT_PATH);

    if (!existsSync(codeJourneyPath)) {
      throw new Error(`CodeJourney agent not found at: ${codeJourneyPath}`);
    }

    // Load ElizaOS agent's .env file
    const agentEnvPath = path.join(codeJourneyPath, '.env');
    const agentEnv: Record<string, string> = {};

    console.log('[CodeJourney] Looking for agent .env at:', agentEnvPath);

    if (existsSync(agentEnvPath)) {
      // Parse .env file and load variables
      const result = dotenvConfig({ path: agentEnvPath });
      if (result.parsed) {
        Object.assign(agentEnv, result.parsed);
        console.log('[CodeJourney] Loaded agent environment variables:', Object.keys(result.parsed).length);
        
        // Check Twitter credentials
        const hasTwitterCreds = !!(
          result.parsed.TWITTER_API_KEY &&
          result.parsed.TWITTER_API_SECRET &&
          result.parsed.TWITTER_ACCESS_TOKEN &&
          result.parsed.TWITTER_ACCESS_TOKEN_SECRET
        );
        console.log('[CodeJourney] Twitter credentials present in agent .env:', hasTwitterCreds);
      }
    } else {
      console.warn('[CodeJourney] Agent .env file not found at:', agentEnvPath);
    }

    // Spawn Bun process in IPC mode
    this.agentProcess = spawn('bun', ['run', 'start'], {
      cwd: codeJourneyPath,
      env: {
        ...process.env,
        ...agentEnv, // Include agent's .env variables
        MODE: 'ipc', // Tell CodeJourney to run in IPC mode
      },
      stdio: ['pipe', 'pipe', 'pipe', 'ipc'], // Enable IPC
    });

    // Handle stdout/stderr
    this.agentProcess.stdout?.on('data', (data) => {
      console.log(`[CodeJourney] ${data.toString().trim()}`);
    });

    this.agentProcess.stderr?.on('data', (data) => {
      console.error(`[CodeJourney Error] ${data.toString().trim()}`);
    });

    // Handle IPC messages
    this.agentProcess.on('message', (message: any) => {
      this.handleIPCMessage(message);
    });

    // Handle process events
    this.agentProcess.on('error', (error) => {
      this.emit('error', `CodeJourney process error: ${error.message}`);
    });

    this.agentProcess.on('exit', (code, signal) => {
      if (code !== 0 && code !== null) {
        this.emit('error', `CodeJourney process exited with code ${code}`);
      }
      this.isReady = false;
      this.agentProcess = null;
    });

    // Wait for ready message
    return new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('CodeJourney agent failed to start (timeout)'));
      }, 30000); // 30 second timeout

      const readyHandler = (message: any) => {
        if (message.type === 'ready') {
          clearTimeout(timeout);
          this.agentProcess?.off('message', readyHandler);
          this.isReady = true;
          this.emit('ready');
          resolve();
        }
      };

      this.agentProcess?.on('message', readyHandler);
    });
  }

  /**
   * Handle IPC messages from CodeJourney agent
   */
  private handleIPCMessage(message: IPCMessage): void {
    const { type, id } = message;

    // Handle response messages
    if (type === 'generate-tweet-response' || type === 'post-tweet-response' || type === 'check-twitter-response') {
      const pending = this.pendingRequests.get(id);
      if (pending) {
        this.pendingRequests.delete(id);

        if (message.success) {
          pending.resolve(message);
        } else {
          pending.reject(new Error(message.error || 'Unknown error'));
        }
      }
    }
  }

  /**
   * Send IPC request to CodeJourney agent
   */
  private sendIPCRequest(type: string, payload: any): Promise<any> {
    if (!this.agentProcess || !this.isReady) {
      return Promise.reject(new Error('CodeJourney agent not ready'));
    }

    const id = uuidv4();

    return new Promise((resolve, reject) => {
      // Store pending request
      this.pendingRequests.set(id, { resolve, reject });

      // Send message
      const message: IPCMessage = {
        type,
        id,
        ...payload,
      };

      this.agentProcess!.send(message);

      // Timeout after 60 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 60000);
    });
  }

  /**
   * Generate a tweet for a task
   */
  async generateTweet(taskId: string, context?: Partial<TweetContext>): Promise<Tweet> {
    if (!this.projectPath || !this.tweetsDir) {
      throw new Error('CodeJourneyService not initialized');
    }

    // Build tweet context
    const tweetContext: TweetContext = {
      taskId,
      taskName: context?.taskName || taskId,
      taskSpec: context?.taskSpec,
      gitDiff: context?.gitDiff,
      completedFeatures: context?.completedFeatures,
    };

    // Request tweet generation from agent
    const response = await this.sendIPCRequest('generate-tweet', {
      context: tweetContext,
    });

    // Create tweet object
    const tweet: Tweet = {
      id: uuidv4(),
      taskId,
      taskName: tweetContext.taskName,
      generatedAt: new Date(),
      tweetText: response.tweetText,
      status: 'draft',
      metadata: {
        generationSource: 'auto',
        taskDiff: tweetContext.gitDiff,
      },
    };

    // Save tweet to disk
    await this.saveTweet(tweet);

    // Emit event
    this.emit('tweet-generated', taskId, tweet);

    return tweet;
  }

  /**
   * Post a tweet to Twitter
   */
  async postTweet(tweetId: string): Promise<PostTweetResult> {
    const tweet = await this.getTweetById(tweetId);
    if (!tweet) {
      throw new Error(`Tweet not found: ${tweetId}`);
    }

    if (tweet.status === 'posted') {
      throw new Error('Tweet already posted');
    }

    // Request tweet posting from agent
    const response = await this.sendIPCRequest('post-tweet', {
      tweetText: tweet.tweetText,
    });

    // Update tweet status
    tweet.status = 'posted';
    tweet.postedAt = new Date();
    tweet.tweetId = response.tweetId;

    await this.saveTweet(tweet);

    // Emit event
    this.emit('tweet-posted', tweetId, response.tweetId);

    return {
      success: true,
      tweetId: response.tweetId,
      tweet,
    };
  }

  /**
   * Get all tweets for the current project
   */
  async getTweets(projectId: string): Promise<Tweet[]> {
    if (!this.tweetsDir) {
      return [];
    }

    const tweets: Tweet[] = [];

    if (existsSync(this.tweetsDir)) {
      const files = readdirSync(this.tweetsDir);

      for (const file of files) {
        if (file.endsWith('.json')) {
          try {
            const filePath = path.join(this.tweetsDir, file);
            const content = readFileSync(filePath, 'utf-8');
            const tweet = JSON.parse(content);

            // Convert date strings back to Date objects
            tweet.generatedAt = new Date(tweet.generatedAt);
            if (tweet.postedAt) {
              tweet.postedAt = new Date(tweet.postedAt);
            }

            tweets.push(tweet);
          } catch (error) {
            console.error(`Failed to load tweet from ${file}:`, error);
          }
        }
      }
    }

    // Sort by generatedAt descending (newest first)
    tweets.sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime());

    return tweets;
  }

  /**
   * Get a specific tweet by ID
   */
  async getTweetById(tweetId: string): Promise<Tweet | null> {
    if (!this.tweetsDir) {
      return null;
    }

    const filePath = path.join(this.tweetsDir, `${tweetId}.json`);

    if (!existsSync(filePath)) {
      return null;
    }

    try {
      const content = readFileSync(filePath, 'utf-8');
      const tweet = JSON.parse(content);

      // Convert date strings back to Date objects
      tweet.generatedAt = new Date(tweet.generatedAt);
      if (tweet.postedAt) {
        tweet.postedAt = new Date(tweet.postedAt);
      }

      return tweet;
    } catch (error) {
      console.error(`Failed to load tweet ${tweetId}:`, error);
      return null;
    }
  }

  /**
   * Update tweet status
   */
  async updateTweetStatus(tweetId: string, status: TweetStatus): Promise<void> {
    const tweet = await this.getTweetById(tweetId);
    if (!tweet) {
      throw new Error(`Tweet not found: ${tweetId}`);
    }

    tweet.status = status;
    await this.saveTweet(tweet);
  }

  /**
   * Update tweet text
   */
  async updateTweetText(tweetId: string, newText: string): Promise<void> {
    if (!this.tweetsDir) {
      throw new Error('CodeJourneyService not initialized');
    }

    const tweet = await this.getTweetById(tweetId);
    if (!tweet) {
      throw new Error(`Tweet not found: ${tweetId}`);
    }

    tweet.tweetText = newText;
    await this.saveTweet(tweet);
  }

  /**
   * Delete a tweet
   */
  async deleteTweet(tweetId: string): Promise<void> {
    if (!this.tweetsDir) {
      throw new Error('CodeJourneyService not initialized');
    }

    const filePath = path.join(this.tweetsDir, `${tweetId}.json`);

    if (existsSync(filePath)) {
      unlinkSync(filePath);
    }
  }

  /**
   * Save tweet to disk
   */
  private async saveTweet(tweet: Tweet): Promise<void> {
    if (!this.tweetsDir) {
      throw new Error('CodeJourneyService not initialized');
    }

    const filePath = path.join(this.tweetsDir, `${tweet.id}.json`);
    writeFileSync(filePath, JSON.stringify(tweet, null, 2), 'utf-8');
  }

  /**
   * Check if CodeJourney is ready
   */
  isCodeJourneyReady(): boolean {
    return this.isReady;
  }

  /**
   * Check if Twitter is connected
   */
  async checkTwitterConnection(): Promise<{ connected: boolean; username?: string }> {
    console.log('[CodeJourney] checkTwitterConnection called, isReady:', this.isReady);
    
    if (!this.isReady) {
      console.log('[CodeJourney] Service not ready, returning false');
      return { connected: false };
    }

    try {
      console.log('[CodeJourney] Sending check-twitter IPC request to ElizaOS agent');
      const response = await this.sendIPCRequest('check-twitter', {});
      console.log('[CodeJourney] Twitter connection response:', response);
      
      return {
        connected: response.connected || false,
        username: response.username
      };
    } catch (error) {
      console.error('[CodeJourney] Failed to check Twitter connection:', error);
      return { connected: false };
    }
  }

  /**
   * Shutdown the CodeJourney service
   */
  async shutdown(): Promise<void> {
    if (this.agentProcess) {
      this.agentProcess.kill('SIGTERM');
      this.agentProcess = null;
    }

    this.isReady = false;
    this.initializationInProgress = false;
    this.currentInitPromise = null;
    this.pendingRequests.clear();
    this.projectPath = null;
    this.tweetsDir = null;
  }
}

// Singleton instance
export const codeJourneyService = new CodeJourneyService();
