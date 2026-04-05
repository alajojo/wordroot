interface Props {
  sentence: string;
  word: string;
  loading: boolean;
  onSentenceChange: (v: string) => void;
  onWordChange: (v: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

export default function InputArea({
  sentence,
  word,
  loading,
  onSentenceChange,
  onWordChange,
  onSubmit,
  onClear,
}: Props) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      onSubmit();
    }
  }

  const hasContent = sentence.trim() || word.trim();

  return (
    <div className="space-y-2">
      <textarea
        value={sentence}
        onChange={e => onSentenceChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="输入包含目标词汇的英文句子"
        rows={3}
        className="w-full rounded-lg border px-3 py-2.5 resize-none focus:outline-none focus:ring-2 transition-shadow"
        style={{
          borderColor: '#d1cfed',
          backgroundColor: '#fafafa',
          lineHeight: '1.6',
          fontSize: '14px',
        }}
      />
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={word}
            onChange={e => onWordChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') onSubmit();
            }}
            placeholder="输入要分析的词"
            className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 transition-shadow"
            style={{
              borderColor: '#d1cfed',
              backgroundColor: '#fafafa',
              fontSize: '14px',
              paddingRight: hasContent ? '28px' : undefined,
            }}
          />
          {hasContent && (
            <button
              onClick={onClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors leading-none"
              aria-label="清空"
              tabIndex={-1}
            >
              ×
            </button>
          )}
        </div>
        <button
          onClick={onSubmit}
          disabled={loading}
          className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
          style={{ backgroundColor: loading ? '#AFA9EC' : '#534AB7' }}
        >
          {loading ? '分析中...' : '分析'}
        </button>
      </div>
      <p className="text-xs text-gray-400">⌘ + Enter 快速分析</p>
    </div>
  );
}
