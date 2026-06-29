'use client';

import ReactMarkdown from 'react-markdown';

type Props = {
  content: string;
};

export default function MarkdownPreview({ content }: Props) {
  return (
    <div
      style={{
        height: '100%',
        overflow: 'auto',
        padding: 24,
        boxSizing: 'border-box',
        lineHeight: 1.8,
        color: '#222',
        background: '#fff',
      }}
    >
      {content.trim() ? (
        <ReactMarkdown>{content}</ReactMarkdown>
      ) : (
        <div style={{ color: '#999' }}>预览区域</div>
      )}
    </div>
  );
}
