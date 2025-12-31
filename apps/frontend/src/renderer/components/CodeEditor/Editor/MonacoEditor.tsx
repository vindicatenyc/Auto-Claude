import { useMonaco } from './useMonaco';

export interface MonacoEditorProps {
  value: string;
  language: string;
  readOnly?: boolean;
  onChange?: (value: string) => void;
}

/**
 * Monaco Editor wrapper component
 * Provides a VS Code-like editor experience with syntax highlighting
 */
export function MonacoEditor({ value, language, readOnly, onChange }: MonacoEditorProps) {
  const { containerRef, isReady } = useMonaco({
    value,
    language,
    readOnly,
    onChange
  });

  return (
    <div className="relative w-full h-full">
      {/* Editor container */}
      <div
        ref={containerRef}
        className="w-full h-full"
        style={{ minHeight: '300px' }}
      />

      {/* Loading indicator */}
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Loading editor...</p>
          </div>
        </div>
      )}
    </div>
  );
}
