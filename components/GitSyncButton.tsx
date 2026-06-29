'use client';

import { useEffect, useState } from 'react';

type GitStatus = {
  initialized: boolean;
  branch: string;
  hasRemote: boolean;
  changedFiles: string[];
};

export default function GitSyncButton() {
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function refreshStatus() {
    const response = await fetch('/api/git/status');
    if (response.ok) {
      setStatus(await response.json());
    }
  }

  async function pushToGitHub() {
    setLoading(true);
    setMessage('正在提交并推送...');

    try {
      const response = await fetch('/api/git/push', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '推送失败');
      setMessage(data.message || '操作完成');
      await refreshStatus();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '推送失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  const changedCount = status?.changedFiles.length || 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
      <button
        onClick={pushToGitHub}
        disabled={loading}
        style={{
          border: '1px solid #2563eb',
          background: loading ? '#93c5fd' : '#2563eb',
          color: '#fff',
          padding: '8px 12px',
          borderRadius: 6,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? '推送中...' : '推送到 GitHub'}
      </button>
      <span style={{ color: '#555' }}>
        {!status
          ? '正在读取 Git 状态'
          : !status.initialized
            ? '尚未初始化 Git，点击推送会自动初始化'
            : changedCount > 0
              ? `有 ${changedCount} 个本地改动`
              : '本地无未提交改动'}
      </span>
      {status?.initialized && !status.hasRemote && (
        <span style={{ color: '#b45309' }}>未配置远程仓库</span>
      )}
      {message && <span style={{ color: '#047857' }}>{message}</span>}
    </div>
  );
}
