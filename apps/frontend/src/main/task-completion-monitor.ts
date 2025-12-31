import { EventEmitter } from 'events';
import { codeJourneyService } from './code-journey-service';
import type { TaskStatus, Task, Tweet } from '../shared/types';
import { existsSync, readFileSync } from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * TaskCompletionMonitor
 *
 * Monitors task status changes and automatically generates tweets
 * when tasks are completed.
 *
 * Events:
 * - 'tweet-auto-generated': Tweet auto-generated for task (taskId, tweet)
 * - 'error': Error occurred (error)
 */
export class TaskCompletionMonitor extends EventEmitter {
  private projectPath: string | null = null;
  private autoGenerateEnabled: boolean = true;

  /**
   * Initialize the monitor for a project
   */
  initialize(projectPath: string, autoGenerate = true): void {
    this.projectPath = projectPath;
    this.autoGenerateEnabled = autoGenerate;
  }

  /**
   * Handle task status change
   * Called by the task store when a task status changes
   */
  async handleTaskStatusChange(
    task: Task,
    oldStatus: TaskStatus,
    newStatus: TaskStatus
  ): Promise<void> {
    // Only auto-generate for task completions
    if (!this.shouldAutoGenerate(oldStatus, newStatus)) {
      return;
    }

    if (!this.autoGenerateEnabled) {
      return;
    }

    try {
      const tweet = await this.generateTweetForTask(task);

      if (tweet) {
        this.emit('tweet-auto-generated', task.id, tweet);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.emit('error', `Failed to auto-generate tweet for task ${task.id}: ${errorMessage}`);
    }
  }

  /**
   * Determine if we should auto-generate a tweet for this status change
   */
  private shouldAutoGenerate(oldStatus: TaskStatus, newStatus: TaskStatus): boolean {
    // Generate tweet when task moves to review status (indicates completion)
    return (
      newStatus === 'ai_review' ||
      newStatus === 'human_review'
    );
  }

  /**
   * Generate a tweet for a completed task
   */
  private async generateTweetForTask(task: Task): Promise<Tweet | null> {
    if (!this.projectPath) {
      throw new Error('TaskCompletionMonitor not initialized');
    }

    try {
      // Build tweet context from task information
      const context = await this.buildTweetContext(task);

      // Request tweet generation from CodeJourneyService
      const tweet = await codeJourneyService.generateTweet(task.id, context);

      return tweet;
    } catch (error) {
      console.error('Failed to generate tweet for task:', error);
      return null;
    }
  }

  /**
   * Build tweet context from task information
   * Gathers task spec, git diff, and feature summary
   */
  private async buildTweetContext(task: Task): Promise<{
    taskName: string;
    taskSpec?: string;
    gitDiff?: string;
    completedFeatures?: string[];
  }> {
    const taskName = task.title || task.id;

    // Try to read task spec if available
    let taskSpec: string | undefined;
    if (this.projectPath && task.specId) {
      // Construct spec path from project path and spec ID
      const specsDir = task.specsPath || path.join(this.projectPath, '.auto_claude', 'specs', task.specId);
      const specPath = path.join(specsDir, 'spec.md');
      if (existsSync(specPath)) {
        try {
          taskSpec = readFileSync(specPath, 'utf-8');
          // Truncate spec to reasonable length (max 1000 chars)
          if (taskSpec.length > 1000) {
            taskSpec = taskSpec.substring(0, 997) + '...';
          }
        } catch (error) {
          console.warn(`Failed to read spec for task ${task.id}:`, error);
        }
      }
    }

    // Try to get git diff from task worktree
    let gitDiff: string | undefined;
    if (this.projectPath && task.specId) {
      // Construct worktree path from project path and spec ID
      const worktreePath = path.join(this.projectPath, '.worktrees', task.specId);
      if (existsSync(worktreePath)) {
        try {
          // Get diff of changes in the worktree
          const { stdout } = await execAsync(
            `git diff main...HEAD`,
            {
              cwd: worktreePath,
              maxBuffer: 1024 * 1024, // 1MB max
            }
          );

          if (stdout.trim()) {
            // Truncate diff to reasonable length (max 2000 chars)
            gitDiff = stdout.trim();
            if (gitDiff.length > 2000) {
              gitDiff = gitDiff.substring(0, 1997) + '...';
            }
          }
        } catch (error) {
          console.warn(`Failed to get git diff for task ${task.id}:`, error);
        }
      }
    }

    // Extract completed features from description or spec
    let completedFeatures: string[] | undefined;
    if (task.description) {
      // Simple heuristic: extract bullet points from description
      const bulletPoints = task.description
        .split('\n')
        .filter((line) => line.trim().match(/^[-*]\s+/))
        .map((line) => line.trim().replace(/^[-*]\s+/, ''))
        .filter((line) => line.length > 0);

      if (bulletPoints.length > 0) {
        completedFeatures = bulletPoints.slice(0, 5); // Limit to 5 features
      }
    }

    return {
      taskName,
      taskSpec,
      gitDiff,
      completedFeatures,
    };
  }

  /**
   * Enable/disable auto-generation
   */
  setAutoGenerate(enabled: boolean): void {
    this.autoGenerateEnabled = enabled;
  }

  /**
   * Check if auto-generation is enabled
   */
  isAutoGenerateEnabled(): boolean {
    return this.autoGenerateEnabled;
  }

  /**
   * Shutdown the monitor
   */
  shutdown(): void {
    this.projectPath = null;
    this.removeAllListeners();
  }
}

// Singleton instance
export const taskCompletionMonitor = new TaskCompletionMonitor();
