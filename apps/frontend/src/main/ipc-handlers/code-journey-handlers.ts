import { ipcMain } from 'electron';
import type { BrowserWindow } from 'electron';
import { codeJourneyService } from '../code-journey-service';
import { taskCompletionMonitor } from '../task-completion-monitor';
import type {
  IPCResult,
  Tweet,
  TweetContext,
  TweetStatus,
  PostTweetResult,
} from '../../shared/types';

/**
 * Register all CodeJourney-related IPC handlers
 */
export function registerCodeJourneyHandlers(
  getMainWindow: () => BrowserWindow | null
): void {
  // ============================================
  // CodeJourney Event Handlers
  // ============================================

  // Forward service events to renderer
  codeJourneyService.on('ready', () => {
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('code-journey:ready');
    }
  });

  codeJourneyService.on('tweet-generated', (taskId: string, tweet: Tweet) => {
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('code-journey:tweet-generated', taskId, tweet);
    }
  });

  codeJourneyService.on('tweet-posted', (tweetId: string, twitterTweetId: string) => {
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('code-journey:tweet-posted', tweetId, twitterTweetId);
    }
  });

  codeJourneyService.on('error', (error: string) => {
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('code-journey:error', error);
    }
  });

  // Forward monitor events to renderer
  taskCompletionMonitor.on('tweet-auto-generated', (taskId: string, tweet: Tweet) => {
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('code-journey:tweet-auto-generated', taskId, tweet);
    }
  });

  taskCompletionMonitor.on('error', (error: string) => {
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('code-journey:monitor-error', error);
    }
  });

  // ============================================
  // CodeJourney Operations
  // ============================================

  /**
   * Initialize CodeJourney for a project
   */
  ipcMain.handle(
    'code-journey:initialize',
    async (_, projectPath: string, autoGenerate = true): Promise<IPCResult<void>> => {
      try {
        await codeJourneyService.initialize(projectPath);
        taskCompletionMonitor.initialize(projectPath, autoGenerate);

        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Check if CodeJourney is ready
   */
  ipcMain.handle(
    'code-journey:check-connection',
    async (): Promise<IPCResult<boolean>> => {
      try {
        const isReady = codeJourneyService.isCodeJourneyReady();
        return { success: true, data: isReady };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Check if Twitter is connected
   */
  ipcMain.handle(
    'code-journey:check-twitter-connection',
    async (): Promise<IPCResult<{ connected: boolean; username?: string }>> => {
      try {
        const result = await codeJourneyService.checkTwitterConnection();
        return { success: true, data: result };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Get all tweets for a project
   */
  ipcMain.handle(
    'code-journey:get-tweets',
    async (_, projectId: string): Promise<IPCResult<Tweet[]>> => {
      try {
        const tweets = await codeJourneyService.getTweets(projectId);
        return { success: true, data: tweets };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Generate a tweet for a task
   */
  ipcMain.handle(
    'code-journey:generate-tweet',
    async (_, taskId: string, context?: Partial<TweetContext>): Promise<IPCResult<Tweet>> => {
      try {
        const tweet = await codeJourneyService.generateTweet(taskId, context);
        return { success: true, data: tweet };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Post a tweet to Twitter
   */
  ipcMain.handle(
    'code-journey:post-tweet',
    async (_, tweetId: string): Promise<IPCResult<PostTweetResult>> => {
      try {
        const result = await codeJourneyService.postTweet(tweetId);
        return { success: true, data: result };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Update tweet status
   */
  ipcMain.handle(
    'code-journey:update-status',
    async (_, tweetId: string, status: TweetStatus): Promise<IPCResult<void>> => {
      try {
        await codeJourneyService.updateTweetStatus(tweetId, status);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Update tweet text
   */
  ipcMain.handle(
    'code-journey:update-tweet-text',
    async (_, tweetId: string, newText: string): Promise<IPCResult<void>> => {
      try {
        await codeJourneyService.updateTweetText(tweetId, newText);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Delete a tweet
   */
  ipcMain.handle(
    'code-journey:delete-tweet',
    async (_, tweetId: string): Promise<IPCResult<void>> => {
      try {
        await codeJourneyService.deleteTweet(tweetId);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Enable/disable auto-generation
   */
  ipcMain.handle(
    'code-journey:set-auto-generate',
    async (_, enabled: boolean): Promise<IPCResult<void>> => {
      try {
        taskCompletionMonitor.setAutoGenerate(enabled);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Check if auto-generation is enabled
   */
  ipcMain.handle(
    'code-journey:is-auto-generate-enabled',
    async (): Promise<IPCResult<boolean>> => {
      try {
        const enabled = taskCompletionMonitor.isAutoGenerateEnabled();
        return { success: true, data: enabled };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );

  /**
   * Shutdown CodeJourney
   */
  ipcMain.handle(
    'code-journey:shutdown',
    async (): Promise<IPCResult<void>> => {
      try {
        await codeJourneyService.shutdown();
        taskCompletionMonitor.shutdown();
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );
}
