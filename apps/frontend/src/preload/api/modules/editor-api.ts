import { ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../../../shared/constants';
import type { IPCResult, FileInfo } from '../../../shared/types';

export interface EditorAPI {
  // File Reading Operations
  readFile: (filePath: string, projectPath: string) => Promise<IPCResult<{ content: string; language: string }>>;
  getFileInfo: (filePath: string, projectPath: string) => Promise<IPCResult<FileInfo>>;

  // File Writing Operations (Phase 2)
  writeFile: (filePath: string, content: string, projectPath: string) => Promise<IPCResult<void>>;
  createFile: (filePath: string, projectPath: string) => Promise<IPCResult<void>>;
  deleteFile: (filePath: string, projectPath: string) => Promise<IPCResult<void>>;
  renameFile: (oldPath: string, newPath: string, projectPath: string) => Promise<IPCResult<void>>;

  // File Watching Operations (Phase 4)
  watchFile: (filePath: string) => Promise<IPCResult<void>>;
  unwatchFile: (filePath: string) => Promise<IPCResult<void>>;

  // Git Diff Operations (Phase 3)
  getFileDiff: (filePath: string, worktreePath: string) => Promise<IPCResult<string>>;
  getWorktreeFiles: (worktreePath: string) => Promise<IPCResult<string[]>>;
}

export const createEditorAPI = (): EditorAPI => ({
  // File Reading Operations
  readFile: (filePath: string, projectPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_READ_FILE, filePath, projectPath),

  getFileInfo: (filePath: string, projectPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_GET_FILE_INFO, filePath, projectPath),

  // File Writing Operations (Phase 2)
  writeFile: (filePath: string, content: string, projectPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_WRITE_FILE, filePath, content, projectPath),

  createFile: (filePath: string, projectPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_CREATE_FILE, filePath, projectPath),

  deleteFile: (filePath: string, projectPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_DELETE_FILE, filePath, projectPath),

  renameFile: (oldPath: string, newPath: string, projectPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_RENAME_FILE, oldPath, newPath, projectPath),

  // File Watching Operations (Phase 4)
  watchFile: (filePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_WATCH_FILE, filePath),

  unwatchFile: (filePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_UNWATCH_FILE, filePath),

  // Git Diff Operations (Phase 3)
  getFileDiff: (filePath: string, worktreePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_GET_FILE_DIFF, filePath, worktreePath),

  getWorktreeFiles: (worktreePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EDITOR_GET_WORKTREE_FILES, worktreePath)
});
