import { useState } from 'react';
import type { SavedItem } from '../types';

interface Props {
  items: SavedItem[];
  activeId: string | null;
  onSelect: (item: SavedItem) => void;
  onClear: () => void;
}

export default function SavedList({ items, activeId, onSelect, onClear }: Props) {
  const [confirmClear, setConfirmClear] = useState(false);

  function handleClear() {
    if (confirmClear) {
      onClear();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mt-2">
        <div className="flex items-center gap-1.5 mb-2">
          <BookmarkIcon className="w-3.5 h-3.5" style={{ color: '#534AB7' }} />
          <span className="text-xs font-medium" style={{ color: '#534AB7' }}>已收藏</span>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          分析完成后点击收藏按钮，记录会出现在这里
        </p>
      </div>
    );
  }

  return (
    <div className="mt-2 flex flex-col h-full">
      <div className="flex items-center gap-1.5 mb-2">
        <BookmarkIcon className="w-3.5 h-3.5" style={{ color: '#534AB7' }} />
        <span className="text-xs font-medium" style={{ color: '#534AB7' }}>
          已收藏 ({items.length})
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 scrollbar-thin min-h-0">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className={`w-full text-left rounded-lg px-3 py-2.5 transition-all border ${
              activeId === item.id
                ? 'border-l-2 bg-purple-50'
                : 'border-transparent hover:bg-gray-50'
            }`}
            style={
              activeId === item.id
                ? { borderLeftColor: '#534AB7', borderLeftWidth: '3px', backgroundColor: '#EEEDFE' }
                : {}
            }
          >
            <div className="text-sm font-medium text-gray-800 truncate">{item.word}</div>
            <div className="text-xs text-gray-400 truncate mt-0.5 line-clamp-1">
              {item.sentence}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t" style={{ borderColor: '#f0eff8' }}>
        {confirmClear ? (
          <div className="flex gap-2">
            <button
              onClick={handleClear}
              className="flex-1 text-xs py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
            >
              确认清空
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="flex-1 text-xs py-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
          </div>
        ) : (
          <button
            onClick={handleClear}
            className="w-full text-xs py-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors"
          >
            清空收藏
          </button>
        )}
      </div>
    </div>
  );
}

function BookmarkIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
    </svg>
  );
}
