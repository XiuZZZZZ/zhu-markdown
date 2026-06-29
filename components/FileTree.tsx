'use client';

import type { FileNode } from '@/lib/file-store';

type Props = {
  files: FileNode[];
  selectedPath: string;
  onSelectFile: (path: string) => void;
  onDelete: (path: string) => void;
};

export default function FileTree({ files, selectedPath, onSelectFile, onDelete }: Props) {
  return (
    <div>
      {files.length === 0 ? (
        <div style={{ color: '#888', fontSize: 14, padding: '12px 4px' }}>暂无文档</div>
      ) : (
        files.map((node) => (
          <TreeNode
            key={node.path}
            node={node}
            selectedPath={selectedPath}
            onSelectFile={onSelectFile}
            onDelete={onDelete}
            level={0}
          />
        ))
      )}
    </div>
  );
}

type TreeNodeProps = Omit<Props, 'files'> & {
  node: FileNode;
  level: number;
};

function TreeNode({
  node,
  selectedPath,
  onSelectFile,
  onDelete,
  level,
}: TreeNodeProps) {
  const isSelected = node.path === selectedPath;

  return (
    <div>
      <div
        onClick={() => node.type === 'file' && onSelectFile(node.path)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '7px 8px',
          paddingLeft: 8 + level * 16,
          borderRadius: 6,
          cursor: node.type === 'file' ? 'pointer' : 'default',
          background: isSelected ? '#e8f1ff' : 'transparent',
          color: isSelected ? '#1d4ed8' : '#222',
          fontSize: 14,
        }}
      >
        <span>{node.type === 'directory' ? '📁' : '📄'}</span>
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={node.path}>
          {node.name}
        </span>
        <button
          title="删除"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(node.path);
          }}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#999',
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      </div>
      {node.type === 'directory' && node.children?.map((child) => (
        <TreeNode
          key={child.path}
          node={child}
          selectedPath={selectedPath}
          onSelectFile={onSelectFile}
          onDelete={onDelete}
          level={level + 1}
        />
      ))}
    </div>
  );
}
