import { useEffect, useRef, useState } from 'react';
import * as monaco from 'monaco-editor';
import { useCodeEditorStore } from '../../../stores/code-editor-store';

export interface UseMonacoOptions {
  language: string;
  value: string;
  readOnly?: boolean;
  onChange?: (value: string) => void;
}

/**
 * Custom hook for Monaco Editor initialization and management
 * Handles editor lifecycle, theme syncing, and content updates
 */
export function useMonaco(options: UseMonacoOptions) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState(false);

  const theme = useCodeEditorStore((state) => state.theme);
  const setMonacoReady = useCodeEditorStore((state) => state.setMonacoReady);

  // Initialize Monaco Editor
  useEffect(() => {
    if (!containerRef.current) return;

    // Configure Monaco to use web workers with blob URLs
    // This must be set before creating the editor
    (window as any).MonacoEnvironment = {
      getWorkerUrl: (_moduleId: string, label: string) => {
        // For now, return empty to disable workers (Phase 1 doesn't need them)
        // Phase 2 will implement proper worker URLs for better performance
        return 'data:text/javascript;charset=utf-8,%0A';
      }
    };

    // Create editor instance
    const editor = monaco.editor.create(containerRef.current, {
      value: options.value,
      language: options.language,
      theme: theme,
      readOnly: options.readOnly || false,
      automaticLayout: true,
      minimap: {
        enabled: true
      },
      scrollBeyondLastLine: false,
      fontSize: 14,
      lineNumbers: 'on',
      glyphMargin: true,
      folding: true,
      lineDecorationsWidth: 10,
      lineNumbersMinChars: 3,
      renderWhitespace: 'selection',
      scrollbar: {
        vertical: 'visible',
        horizontal: 'visible',
        verticalScrollbarSize: 12,
        horizontalScrollbarSize: 12
      }
    });

    editorRef.current = editor;
    setIsReady(true);
    setMonacoReady(true);

    // Handle content changes
    if (options.onChange) {
      const disposable = editor.onDidChangeModelContent(() => {
        options.onChange?.(editor.getValue());
      });

      return () => {
        disposable.dispose();
        editor.dispose();
        setMonacoReady(false);
      };
    }

    return () => {
      editor.dispose();
      setMonacoReady(false);
    };
  }, []); // Only run on mount

  // Update content when options.value changes
  useEffect(() => {
    if (!editorRef.current || !isReady) return;

    const editor = editorRef.current;
    const currentValue = editor.getValue();

    // Only update if value actually changed (avoid cursor reset)
    if (currentValue !== options.value) {
      const position = editor.getPosition();
      editor.setValue(options.value);

      // Restore cursor position if possible
      if (position) {
        editor.setPosition(position);
      }
    }
  }, [options.value, isReady]);

  // Update language when it changes
  useEffect(() => {
    if (!editorRef.current || !isReady) return;

    const model = editorRef.current.getModel();
    if (model) {
      monaco.editor.setModelLanguage(model, options.language);
    }
  }, [options.language, isReady]);

  // Update read-only state
  useEffect(() => {
    if (!editorRef.current || !isReady) return;

    editorRef.current.updateOptions({
      readOnly: options.readOnly || false
    });
  }, [options.readOnly, isReady]);

  // Sync theme with app theme
  useEffect(() => {
    if (!editorRef.current || !isReady) return;

    monaco.editor.setTheme(theme);
  }, [theme, isReady]);

  return {
    containerRef,
    editor: editorRef.current,
    isReady
  };
}
