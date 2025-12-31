import { useEffect, useState } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react';
import { useCodeEditorStore } from '../../../stores/code-editor-store';
import type { FileNode } from '../../../../shared/types';

export interface FileTreeProps {
  rootPath: string;
  onFileSelect: (path: string) => void;
}

/**
 * Recursive file tree component
 * Displays directories and files with expand/collapse functionality
 */
export function FileTree({ rootPath, onFileSelect }: FileTreeProps) {
  const [rootNodes, setRootNodes] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load root directory
  useEffect(() => {
    loadDirectory(rootPath);
  }, [rootPath]);

  async function loadDirectory(dirPath: string) {
    setLoading(true);
    setError(null);

    try {
      const result = await window.electronAPI.listDirectory(dirPath);

      if (result.success && result.data) {
        setRootNodes(result.data);
      } else {
        setError(result.error || 'Failed to load directory');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load directory');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        Loading files...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-sm text-destructive">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto">
      <div className="p-2">
        {rootNodes.map((node) => (
          <FileTreeNode
            key={node.path}
            node={node}
            onFileSelect={onFileSelect}
            level={0}
          />
        ))}
      </div>
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileNode;
  onFileSelect: (path: string) => void;
  level: number;
}

function FileTreeNode({ node, onFileSelect, level }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [children, setChildren] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(false);

  const expandedPaths = useCodeEditorStore((state) => state.expandedPaths);
  const toggleExpanded = useCodeEditorStore((state) => state.toggleExpanded);

  // Load children when expanded
  useEffect(() => {
    if (isExpanded && node.isDirectory && children.length === 0) {
      loadChildren();
    }
  }, [isExpanded]);

  async function loadChildren() {
    setLoading(true);

    try {
      const result = await window.electronAPI.listDirectory(node.path);

      if (result.success && result.data) {
        setChildren(result.data);
      }
    } catch (err) {
      console.error('Failed to load directory:', err);
    } finally {
      setLoading(false);
    }
  }

  function handleClick() {
    if (node.isDirectory) {
      // Toggle expansion
      setIsExpanded(!isExpanded);
      toggleExpanded(node.path);
    } else {
      // Open file
      onFileSelect(node.path);
    }
  }

  const paddingLeft = level * 12 + 8;

  return (
    <div>
      {/* Node row */}
      <div
        className="flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-accent rounded-sm"
        style={{ paddingLeft: `${paddingLeft}px` }}
        onClick={handleClick}
      >
        {/* Expand/collapse chevron (for directories) */}
        {node.isDirectory ? (
          <div className="flex-shrink-0 w-4 h-4">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </div>
        ) : (
          <div className="flex-shrink-0 w-4" />
        )}

        {/* Icon */}
        <div className="flex-shrink-0 w-4 h-4 text-muted-foreground">
          {node.isDirectory ? (
            isExpanded ? (
              <FolderOpen className="w-4 h-4" />
            ) : (
              <Folder className="w-4 h-4" />
            )
          ) : (
            <File className="w-4 h-4" />
          )}
        </div>

        {/* Name */}
        <span className="text-sm truncate">{node.name}</span>

        {/* Loading indicator */}
        {loading && (
          <div className="ml-auto flex-shrink-0">
            <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        )}
      </div>

      {/* Children (recursive) */}
      {isExpanded && node.isDirectory && children.length > 0 && (
        <div>
          {children.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              onFileSelect={onFileSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
