'use client';

import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import FileTree from '@/components/FileTree';
import GitSyncButton from '@/components/GitSyncButton';
import MarkdownEditor from '@/components/MarkdownEditor';
import MarkdownPreview from '@/components/MarkdownPreview';
import type { FileNode } from '@/lib/file-store';

export default function HomePage() {
  const [files, setFiles] = useState<FileNode[]>([]);
  const [selectedPath, setSelectedPath] = useState('');
  const [content, setContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [status, setStatus] = useState('准备就绪');
  const hasUnsavedChanges = content !== savedContent;

  async function loadFiles() {
    const response = await fetch('/api/files');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '加载文件失败');
    setFiles(data.files || []);
  }

  async function openFile(path: string) {
    if (hasUnsavedChanges && !window.confirm('当前文档尚未保存，确定切换吗？')) return;

    const response = await fetch(`/api/files/content?path=${encodeURIComponent(path)}`);
    const data = await response.json();
    if (!response.ok) {
      setStatus(data.error || '读取失败');
      return;
    }

    setSelectedPath(path);
    setContent(data.content || '');
    setSavedContent(data.content || '');
    setStatus(`已打开：${path}`);
  }

  async function saveFile() {
    if (!selectedPath) {
      setStatus('请先选择或新建一个 Markdown 文件');
      return;
    }

    const response = await fetch('/api/files/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: selectedPath, content }),
    });
    const data = await response.json();

    if (!response.ok) {
      setStatus(data.error || '保存失败');
      return;
    }

    setSavedContent(content);
    setStatus(`已保存：${selectedPath}`);
  }

  async function createFile() {
    const path = window.prompt('请输入文档路径，例如：日记/今天.md');
    if (!path) return;

    const response = await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, type: 'file' }),
    });
    const data = await response.json();

    if (!response.ok) {
      setStatus(data.error || '创建文档失败');
      return;
    }

    await loadFiles();
    await openFile(data.path);
  }

  async function createDirectory() {
    const path = window.prompt('请输入目录路径，例如：日记/2026');
    if (!path) return;

    const response = await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, type: 'directory' }),
    });
    const data = await response.json();

    if (!response.ok) {
      setStatus(data.error || '创建目录失败');
      return;
    }

    await loadFiles();
    setStatus(`已创建目录：${data.path}`);
  }

  async function deletePath(path: string) {
    if (!window.confirm(`确定删除「${path}」吗？此操作不可恢复。`)) return;

    const response = await fetch(`/api/files?path=${encodeURIComponent(path)}`, {
      method: 'DELETE',
    });
    const data = await response.json();

    if (!response.ok) {
      setStatus(data.error || '删除失败');
      return;
    }

    if (path === selectedPath || selectedPath.startsWith(`${path}/`)) {
      setSelectedPath('');
      setContent('');
      setSavedContent('');
    }

    await loadFiles();
    setStatus(`已删除：${path}`);
  }

  useEffect(() => {
    loadFiles().catch((error) => setStatus(error.message));
  }, []);

  return (
    <main style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f3f4f6' }}>
      <header
        style={{
          height: 58,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          borderBottom: '1px solid #ddd',
          background: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <strong style={{ fontSize: 18 }}>Zhu Markdown</strong>
          <button onClick={createFile} style={buttonStyle}>新建文档</button>
          <button onClick={createDirectory} style={buttonStyle}>新建目录</button>
          <button onClick={saveFile} style={primaryButtonStyle} disabled={!selectedPath}>保存</button>
          <span style={{ color: hasUnsavedChanges ? '#b45309' : '#047857', fontSize: 13 }}>
            {hasUnsavedChanges ? '有未保存修改' : '已保存'}
          </span>
        </div>
        <GitSyncButton />
      </header>

      <section style={{ flex: 1, display: 'grid', gridTemplateColumns: '260px 1fr 1fr', minHeight: 0 }}>
        <aside style={{ borderRight: '1px solid #ddd', background: '#fff', padding: 12, overflow: 'auto' }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>目录</div>
          <FileTree files={files} selectedPath={selectedPath} onSelectFile={openFile} onDelete={deletePath} />
        </aside>

        <section style={{ minHeight: 0, borderRight: '1px solid #ddd' }}>
          {selectedPath ? (
            <MarkdownEditor value={content} onChange={setContent} />
          ) : (
            <EmptyPanel text="请选择或新建一个 Markdown 文档" />
          )}
        </section>

        <section style={{ minHeight: 0 }}>
          <MarkdownPreview content={content} />
        </section>
      </section>

      <footer style={{ height: 30, padding: '6px 12px', boxSizing: 'border-box', color: '#666', fontSize: 13, background: '#fff', borderTop: '1px solid #ddd' }}>
        {status} {selectedPath ? `｜当前文档：${selectedPath}` : ''}
      </footer>
    </main>
  );
}

function EmptyPanel({ text }: { text: string }) {
  return (
    <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#999' }}>
      {text}
    </div>
  );
}

const buttonStyle: CSSProperties = {
  border: '1px solid #d1d5db',
  background: '#fff',
  color: '#111827',
  padding: '8px 12px',
  borderRadius: 6,
  cursor: 'pointer',
};

const primaryButtonStyle: CSSProperties = {
  ...buttonStyle,
  border: '1px solid #16a34a',
  background: '#16a34a',
  color: '#fff',
};
