interface Props {
  word: string;
  sentence: string;
  result: string | null;
  loading: boolean;
  error: string | null;
  isSaved: boolean;
  onSave: () => void;
}

const CARDS = [
  {
    key: '认知意象',
    color: '#534AB7',
    bg: '#f5f4fd',
    dot: '#534AB7',
  },
  {
    key: '意象延伸',
    color: '#0F6E56',
    bg: '#f0faf7',
    dot: '#0F6E56',
  },
  {
    key: '在这句话中',
    color: '#D85A30',
    bg: '#fdf4f0',
    dot: '#D85A30',
  },
];

function parseResult(result: string): Record<string, string> {
  const sections: Record<string, string> = {};
  for (const card of CARDS) {
    const regex = new RegExp(
      `【${card.key}】\\s*([\\s\\S]*?)(?=【|$)`,
      'i'
    );
    const match = result.match(regex);
    if (match) {
      sections[card.key] = match[1].trim();
    }
  }
  return sections;
}

function highlightWord(sentence: string, word: string): React.ReactNode {
  if (!word) return sentence;
  const parts = sentence.split(new RegExp(`(${word})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === word.toLowerCase() ? (
      <span
        key={i}
        className="font-semibold underline decoration-2"
        style={{ color: '#534AB7', textDecorationColor: '#534AB7' }}
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

function formatSectionText(text: string, word: string): React.ReactNode {
  const lines = text.split('\n').filter(l => l.trim());
  return lines.map((line, i) => {
    const isExample = /^[-•]/.test(line.trim()) || /^[A-Z].*\(.*\)/.test(line.trim());
    if (isExample) {
      const highlighted = line.split(new RegExp(`(\\b${word}\\b)`, 'gi')).map((part, j) =>
        part.toLowerCase() === word.toLowerCase() ? (
          <strong key={j}>{part}</strong>
        ) : (
          part
        )
      );
      return (
        <div
          key={i}
          className="rounded-lg px-3 py-2 text-xs my-2"
          style={{ backgroundColor: '#f0f0f0', fontSize: '13px', lineHeight: '1.7' }}
        >
          {highlighted}
        </div>
      );
    }
    return (
      <p key={i} className="mb-2 last:mb-0" style={{ lineHeight: '1.85', fontSize: '15px' }}>
        {line}
      </p>
    );
  });
}

export default function ResultPanel({ word, sentence, result, loading, error, isSaved, onSave }: Props) {
  if (loading) {
    return (
      <div className="flex-1 p-6 md:p-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-100 rounded-lg w-32" />
          <div className="h-4 bg-gray-100 rounded w-full" />
          <div className="h-4 bg-gray-100 rounded w-3/4" />
          <div className="space-y-3 mt-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="rounded-xl p-5 border border-gray-100">
                <div className="h-4 bg-gray-100 rounded w-24 mb-3" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-3 bg-gray-100 rounded w-5/6" />
                  <div className="h-3 bg-gray-100 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-6 md:p-10 flex items-start justify-center">
        <div
          className="max-w-md w-full rounded-xl p-5 border"
          style={{ backgroundColor: '#fff5f3', borderColor: '#fbd0c5' }}
        >
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-medium text-red-700 text-sm">分析失败</p>
              <p className="text-red-600 text-sm mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex-1 p-6 md:p-10 flex flex-col items-center justify-center text-center">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ backgroundColor: '#EEEDFE' }}
        >
          <span className="text-3xl">🔍</span>
        </div>
        <h2 className="text-lg font-medium text-gray-700 mb-2">透视词汇的认知意象</h2>
        <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
          输入句子和词汇，开始透视认知意象
        </p>
        <p className="text-xs text-gray-300 mt-4">
          示例：句子 "I can't get over how beautiful it is." / 词汇 over
        </p>
      </div>
    );
  }

  const sections = parseResult(result);

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-thin">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1
            className="font-medium tracking-tight"
            style={{ fontSize: '28px', color: '#1a1a1a', fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            {word}
          </h1>
          <p className="text-sm text-gray-400 mt-1 leading-relaxed max-w-lg">
            {highlightWord(sentence, word)}
          </p>
        </div>
        <button
          onClick={onSave}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border whitespace-nowrap ml-4 flex-shrink-0 ${
            isSaved
              ? 'text-purple-700 border-purple-200'
              : 'text-gray-500 border-gray-200 hover:border-purple-200 hover:text-purple-600'
          }`}
          style={isSaved ? { backgroundColor: '#EEEDFE' } : {}}
        >
          <BookmarkIcon filled={isSaved} className="w-3.5 h-3.5" />
          {isSaved ? '已收藏' : '收藏'}
        </button>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {CARDS.map(card => (
          <div
            key={card.key}
            className="rounded-xl p-5 border"
            style={{
              backgroundColor: card.bg,
              borderColor: card.color + '22',
              borderWidth: '0.5px',
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: card.dot }}
              />
              <span
                className="text-xs font-medium tracking-wide"
                style={{ color: card.color, fontSize: '12px' }}
              >
                {card.key}
              </span>
            </div>
            <div className="text-gray-700">
              {sections[card.key]
                ? formatSectionText(sections[card.key], word)
                : <p className="text-sm text-gray-400 italic">内容解析中...</p>
              }
            </div>
          </div>
        ))}
      </div>

      {/* Footer tip */}
      <div
        className="mt-6 rounded-xl p-5"
        style={{ backgroundColor: '#f5f5f7', borderWidth: '0.5px', border: '0.5px solid #e8e8ef' }}
      >
        <p className="text-xs text-gray-500 leading-relaxed">
          <strong className="text-gray-600">为什么这样学？</strong>
          语法书列举十几种"意思"，但它们不是不同的意思，而是同一个意象在不同场景的投影。大脑理解语言不靠翻译清单，靠的是一个可感知的心理画面。建立了这个意象，以后遇到任何含该词的表达，你都能自己推出它的意思。
        </p>
      </div>
    </div>
  );
}

function BookmarkIcon({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
    </svg>
  );
}

