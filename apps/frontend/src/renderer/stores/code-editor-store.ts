import { create } from 'zustand';

export type EditorContext = 'main' | 'worktree';

export interface OpenFile {
  path: string;
  content: string;
  language: string;
  isDirty: boolean;
}

interface CodeEditorState {
  // Context awareness
  context: EditorContext;
  activeWorktreeId: string | null;
  rootPath: string | null;

  // File tree state
  expandedPaths: Set<string>;

  // Editor state
  openFiles: OpenFile[];
  activeFileIndex: number;
  unsavedChanges: Map<string, boolean>;

  // Monaco state
  monacoReady: boolean;
  theme: 'vs-dark' | 'vs-light';

  // Actions
  setContext: (context: EditorContext, worktreeId?: string) => void;
  openFile: (path: string, content: string, language: string) => void;
  closeFile: (path: string) => void;
  saveFile: (path: string) => Promise<void>;
  updateContent: (path: string, content: string) => void;
  switchToFile: (index: number) => void;
  setMonacoReady: (ready: boolean) => void;
  setTheme: (theme: 'vs-dark' | 'vs-light') => void;
  toggleExpanded: (path: string) => void;

  // Selectors
  getActiveFile: () => OpenFile | null;
  hasUnsavedChanges: () => boolean;
}

export const useCodeEditorStore = create<CodeEditorState>((set, get) => ({
  // Initial state
  context: 'main',
  activeWorktreeId: null,
  rootPath: null,
  expandedPaths: new Set<string>(),
  openFiles: [],
  activeFileIndex: -1,
  unsavedChanges: new Map<string, boolean>(),
  monacoReady: false,
  theme: 'vs-dark',

  // Actions
  setContext: (context, worktreeId) => {
    set({ context, activeWorktreeId: worktreeId || null });
  },

  openFile: (path, content, language) => {
    const { openFiles } = get();
    const existingIndex = openFiles.findIndex((f) => f.path === path);

    if (existingIndex >= 0) {
      // File already open, just switch to it
      set({ activeFileIndex: existingIndex });
    } else {
      // Open new file
      const newFile: OpenFile = {
        path,
        content,
        language,
        isDirty: false
      };
      set({
        openFiles: [...openFiles, newFile],
        activeFileIndex: openFiles.length
      });
    }
  },

  closeFile: (path) => {
    const { openFiles, activeFileIndex } = get();
    const index = openFiles.findIndex((f) => f.path === path);

    if (index === -1) return;

    const newFiles = openFiles.filter((_, i) => i !== index);
    let newIndex = activeFileIndex;

    // Adjust active index if needed
    if (index === activeFileIndex) {
      newIndex = Math.max(0, index - 1);
    } else if (index < activeFileIndex) {
      newIndex = activeFileIndex - 1;
    }

    if (newFiles.length === 0) {
      newIndex = -1;
    }

    set({ openFiles: newFiles, activeFileIndex: newIndex });

    // Clean up unsaved changes map
    const { unsavedChanges } = get();
    unsavedChanges.delete(path);
  },

  saveFile: async (path) => {
    const { openFiles } = get();
    const fileIndex = openFiles.findIndex((f) => f.path === path);

    if (fileIndex === -1) return;

    // In Phase 1, we just mark as saved (no actual IPC call yet)
    // This will be implemented in Phase 2
    const newFiles = [...openFiles];
    newFiles[fileIndex] = { ...newFiles[fileIndex], isDirty: false };

    set({ openFiles: newFiles });

    const { unsavedChanges } = get();
    unsavedChanges.set(path, false);
  },

  updateContent: (path, content) => {
    const { openFiles } = get();
    const fileIndex = openFiles.findIndex((f) => f.path === path);

    if (fileIndex === -1) return;

    const newFiles = [...openFiles];
    const currentContent = newFiles[fileIndex].content;
    const isDirty = content !== currentContent;

    newFiles[fileIndex] = {
      ...newFiles[fileIndex],
      content,
      isDirty
    };

    set({ openFiles: newFiles });

    const { unsavedChanges } = get();
    unsavedChanges.set(path, isDirty);
  },

  switchToFile: (index) => {
    const { openFiles } = get();
    if (index >= 0 && index < openFiles.length) {
      set({ activeFileIndex: index });
    }
  },

  setMonacoReady: (ready) => {
    set({ monacoReady: ready });
  },

  setTheme: (theme) => {
    set({ theme });
  },

  toggleExpanded: (path) => {
    const { expandedPaths } = get();
    const newExpanded = new Set(expandedPaths);

    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }

    set({ expandedPaths: newExpanded });
  },

  // Selectors
  getActiveFile: () => {
    const { openFiles, activeFileIndex } = get();
    if (activeFileIndex >= 0 && activeFileIndex < openFiles.length) {
      return openFiles[activeFileIndex];
    }
    return null;
  },

  hasUnsavedChanges: () => {
    const { openFiles } = get();
    return openFiles.some((f) => f.isDirty);
  }
}));
