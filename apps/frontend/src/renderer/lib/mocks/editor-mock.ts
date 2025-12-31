/**
 * Editor mock for browser development
 * Provides mock implementations for Code Editor operations
 */

import type { IPCResult, FileInfo } from '../../../shared/types';

export const editorMock = {
  // File Reading Operations
  readFile: async (filePath: string, _projectPath: string): Promise<IPCResult<{ content: string; language: string }>> => {
    console.warn('[Editor Mock] readFile:', filePath);
    return {
      success: true,
      data: {
        content: `// Mock file content for: ${filePath}\n\nexport function mockFunction() {\n  console.log('This is mock code');\n}\n`,
        language: 'typescript'
      }
    };
  },

  getFileInfo: async (filePath: string, _projectPath: string): Promise<IPCResult<FileInfo>> => {
    console.warn('[Editor Mock] getFileInfo:', filePath);
    return {
      success: true,
      data: {
        path: filePath,
        size: 1024,
        modified: Date.now(),
        isDirectory: false,
        language: 'typescript'
      }
    };
  },

  // File Writing Operations (Phase 2 - stubs for now)
  writeFile: async (filePath: string, _content: string, _projectPath: string): Promise<IPCResult<void>> => {
    console.warn('[Editor Mock] writeFile:', filePath);
    return { success: true };
  },

  createFile: async (filePath: string, _projectPath: string): Promise<IPCResult<void>> => {
    console.warn('[Editor Mock] createFile:', filePath);
    return { success: true };
  },

  deleteFile: async (filePath: string, _projectPath: string): Promise<IPCResult<void>> => {
    console.warn('[Editor Mock] deleteFile:', filePath);
    return { success: true };
  },

  renameFile: async (oldPath: string, newPath: string, _projectPath: string): Promise<IPCResult<void>> => {
    console.warn('[Editor Mock] renameFile:', oldPath, '->', newPath);
    return { success: true };
  },

  // File Watching Operations (Phase 4 - stubs for now)
  watchFile: async (filePath: string): Promise<IPCResult<void>> => {
    console.warn('[Editor Mock] watchFile:', filePath);
    return { success: true };
  },

  unwatchFile: async (filePath: string): Promise<IPCResult<void>> => {
    console.warn('[Editor Mock] unwatchFile:', filePath);
    return { success: true };
  },

  // Git Diff Operations (Phase 3 - stubs for now)
  getFileDiff: async (filePath: string, worktreePath: string): Promise<IPCResult<string>> => {
    console.warn('[Editor Mock] getFileDiff:', filePath, worktreePath);
    return {
      success: true,
      data: '+ Added line\n- Removed line\n'
    };
  },

  getWorktreeFiles: async (worktreePath: string): Promise<IPCResult<string[]>> => {
    console.warn('[Editor Mock] getWorktreeFiles:', worktreePath);
    return {
      success: true,
      data: ['/path/to/file1.ts', '/path/to/file2.ts']
    };
  }
};
