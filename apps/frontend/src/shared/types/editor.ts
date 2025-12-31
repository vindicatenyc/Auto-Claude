/**
 * Code Editor types
 */

export type EditorContext = 'main' | 'worktree';

export interface OpenFile {
  path: string;
  content: string;
  language: string;
  isDirty: boolean;
}

export interface FileInfo {
  path: string;
  size: number;
  modified: number;
  isDirectory: boolean;
  language?: string;
}

export interface EditorTheme {
  name: string;
  monaco: 'vs-dark' | 'vs-light';
}
