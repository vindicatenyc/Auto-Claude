import { ipcMain } from 'electron';
import { readFileSync, statSync } from 'fs';
import path from 'path';
import { IPC_CHANNELS } from '../../shared/constants';
import type { IPCResult, FileInfo } from '../../shared/types';

// Maximum file size to read (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// File extensions to language mapping
const LANGUAGE_MAP: Record<string, string> = {
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.py': 'python',
  '.java': 'java',
  '.c': 'c',
  '.cpp': 'cpp',
  '.h': 'c',
  '.hpp': 'cpp',
  '.cs': 'csharp',
  '.go': 'go',
  '.rs': 'rust',
  '.php': 'php',
  '.rb': 'ruby',
  '.swift': 'swift',
  '.kt': 'kotlin',
  '.scala': 'scala',
  '.sh': 'shell',
  '.bash': 'shell',
  '.zsh': 'shell',
  '.fish': 'shell',
  '.ps1': 'powershell',
  '.sql': 'sql',
  '.json': 'json',
  '.xml': 'xml',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.toml': 'toml',
  '.ini': 'ini',
  '.conf': 'ini',
  '.md': 'markdown',
  '.html': 'html',
  '.htm': 'html',
  '.css': 'css',
  '.scss': 'scss',
  '.sass': 'sass',
  '.less': 'less',
  '.vue': 'vue',
  '.svelte': 'svelte',
  '.r': 'r',
  '.dart': 'dart',
  '.lua': 'lua',
  '.pl': 'perl',
  '.ex': 'elixir',
  '.exs': 'elixir',
  '.erl': 'erlang',
  '.hrl': 'erlang',
  '.clj': 'clojure',
  '.cljs': 'clojure',
  '.cljc': 'clojure',
  '.vim': 'vim',
  '.dockerfile': 'dockerfile',
  '.graphql': 'graphql',
  '.proto': 'protobuf',
  '.tf': 'terraform',
  '.hcl': 'hcl'
};

/**
 * Validate that a file path is within the project directory
 * Prevents path traversal attacks
 */
function validatePath(filePath: string, projectPath: string): boolean {
  const resolvedPath = path.resolve(filePath);
  const resolvedProject = path.resolve(projectPath);
  return resolvedPath.startsWith(resolvedProject);
}

/**
 * Detect language from file extension
 */
function detectLanguage(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return LANGUAGE_MAP[ext] || 'plaintext';
}

/**
 * Register all editor-related IPC handlers
 */
export function registerEditorHandlers(): void {
  // ============================================
  // File Reading Operations
  // ============================================

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_READ_FILE,
    async (_, filePath: string, projectPath: string): Promise<IPCResult<{ content: string; language: string }>> => {
      try {
        // Validate path is within project
        if (!validatePath(filePath, projectPath)) {
          return {
            success: false,
            error: 'Access denied: File is outside project directory'
          };
        }

        // Check file size
        const stats = statSync(filePath);
        if (stats.size > MAX_FILE_SIZE) {
          return {
            success: false,
            error: `File too large (${(stats.size / 1024 / 1024).toFixed(1)}MB). Maximum 5MB.`
          };
        }

        // Check if it's a directory
        if (stats.isDirectory()) {
          return {
            success: false,
            error: 'Cannot read directory as file'
          };
        }

        // Read file content
        const content = readFileSync(filePath, 'utf-8');
        const language = detectLanguage(filePath);

        return {
          success: true,
          data: { content, language }
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Failed to read file'
        };
      }
    }
  );

  // ============================================
  // File Info Operations
  // ============================================

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_GET_FILE_INFO,
    async (_, filePath: string, projectPath: string): Promise<IPCResult<FileInfo>> => {
      try {
        // Validate path is within project
        if (!validatePath(filePath, projectPath)) {
          return {
            success: false,
            error: 'Access denied: File is outside project directory'
          };
        }

        const stats = statSync(filePath);
        const language = stats.isDirectory() ? undefined : detectLanguage(filePath);

        return {
          success: true,
          data: {
            path: filePath,
            size: stats.size,
            modified: stats.mtimeMs,
            isDirectory: stats.isDirectory(),
            language
          }
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Failed to get file info'
        };
      }
    }
  );

  // ============================================
  // File Writing Operations (Phase 2)
  // ============================================

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_WRITE_FILE,
    async (_): Promise<IPCResult<void>> => {
      // Phase 2 implementation
      return {
        success: false,
        error: 'File writing not yet implemented (Phase 2)'
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_CREATE_FILE,
    async (_): Promise<IPCResult<void>> => {
      // Phase 2 implementation
      return {
        success: false,
        error: 'File creation not yet implemented (Phase 2)'
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_DELETE_FILE,
    async (_): Promise<IPCResult<void>> => {
      // Phase 2 implementation
      return {
        success: false,
        error: 'File deletion not yet implemented (Phase 2)'
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_RENAME_FILE,
    async (_): Promise<IPCResult<void>> => {
      // Phase 2 implementation
      return {
        success: false,
        error: 'File renaming not yet implemented (Phase 2)'
      };
    }
  );

  // ============================================
  // File Watching Operations (Phase 4)
  // ============================================

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_WATCH_FILE,
    async (_): Promise<IPCResult<void>> => {
      // Phase 4 implementation
      return {
        success: false,
        error: 'File watching not yet implemented (Phase 4)'
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_UNWATCH_FILE,
    async (_): Promise<IPCResult<void>> => {
      // Phase 4 implementation
      return {
        success: false,
        error: 'File unwatching not yet implemented (Phase 4)'
      };
    }
  );

  // ============================================
  // Git Diff Operations (Phase 3)
  // ============================================

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_GET_FILE_DIFF,
    async (_): Promise<IPCResult<string>> => {
      // Phase 3 implementation
      return {
        success: false,
        error: 'Git diff not yet implemented (Phase 3)'
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.EDITOR_GET_WORKTREE_FILES,
    async (_): Promise<IPCResult<string[]>> => {
      // Phase 3 implementation
      return {
        success: false,
        error: 'Worktree file listing not yet implemented (Phase 3)'
      };
    }
  );
}
