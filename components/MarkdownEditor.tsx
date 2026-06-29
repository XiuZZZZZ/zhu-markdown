'use client';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function MarkdownEditor({ value, onChange }: Props) {
  return (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="在这里输入 Markdown 内容..."
      spellCheck={false}
      style={{
        width: '100%',
        height: '100%',
        resize: 'none',
        border: 'none',
        outline: 'none',
        padding: 18,
        boxSizing: 'border-box',
        fontSize: 15,
        lineHeight: 1.7,
        fontFamily: 'Consolas, Monaco, monospace',
        background: '#fbfbfb',
      }}
    />
  );
}
