import { useEffect } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { useProjectStore } from '../../stores/project-store';
import { useCodeEditorStore } from '../../stores/code-editor-store';
import { FileTree } from './FileTree/FileTree';
import { MonacoEditor } from './Editor/MonacoEditor';

/**
 * Code Editor View - Main orchestrator for the code editor interface
 * Combines file tree (left) and Monaco editor (right) with resizable panels
 */
export function CodeEditorView() {
  const projects = useProjectStore((state) => state.projects);
  const selectedProjectId = useProjectStore((state) => state.selectedProjectId);
  const activeProjectId = useProjectStore((state) => state.activeProjectId);
  const selectedProject = projects.find((p) => p.id === (activeProjectId || selectedProjectId));

  const {
    openFiles,
    activeFileIndex,
    openFile,
    updateContent,
    getActiveFile
  } = useCodeEditorStore();

  const activeFile = getActiveFile();

  // Handle file selection from tree
  async function handleFileSelect(filePath: string) {
    if (!selectedProject) return;

    try {
      const result = await window.electronAPI.readFile(filePath, selectedProject.path);

      if (result.success && result.data) {
        const { content, language } = result.data;
        openFile(filePath, content, language);
      } else {
        console.error('Failed to read file:', result.error);
      }
    } catch (error) {
      console.error('Failed to read file:', error);
    }
  }

  // Handle content changes in Monaco
  function handleContentChange(newContent: string) {
    if (!activeFile) return;
    updateContent(activeFile.path, newContent);
  }

  // Show message if no project selected
  if (!selectedProject) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">
            No project selected
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Select a project from the sidebar to start editing
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <h2 className="text-lg font-semibold">
          Code Editor - {selectedProject.name}
        </h2>
      </div>

      {/* Main content with resizable panels */}
      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* File Tree Panel */}
          <Panel defaultSize={20} minSize={15} maxSize={40}>
            <div className="h-full border-r">
              <div className="px-3 py-2 border-b bg-muted/50">
                <p className="text-sm font-medium">Files</p>
              </div>
              <FileTree
                rootPath={selectedProject.path}
                onFileSelect={handleFileSelect}
              />
            </div>
          </Panel>

          {/* Resize handle */}
          <PanelResizeHandle className="w-1 bg-border hover:bg-primary transition-colors" />

          {/* Editor Panel */}
          <Panel defaultSize={80}>
            <div className="h-full flex flex-col">
              {activeFile ? (
                <>
                  {/* File path indicator */}
                  <div className="px-4 py-2 border-b bg-muted/30">
                    <p className="text-sm text-muted-foreground truncate">
                      {activeFile.path}
                    </p>
                  </div>

                  {/* Monaco Editor */}
                  <div className="flex-1 overflow-hidden">
                    <MonacoEditor
                      value={activeFile.content}
                      language={activeFile.language}
                      onChange={handleContentChange}
                    />
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-lg text-muted-foreground">
                      No file open
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Select a file from the tree to start editing
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}
