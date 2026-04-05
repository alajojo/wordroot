import InputArea from './InputArea';
import SavedList from './SavedList';
import type { SavedItem } from '../types';

interface Props {
  sentence: string;
  word: string;
  loading: boolean;
  savedItems: SavedItem[];
  activeId: string | null;
  onSentenceChange: (v: string) => void;
  onWordChange: (v: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onSelectSaved: (item: SavedItem) => void;
  onClearSaved: () => void;
  onOpenSettings: () => void;
}

export default function Sidebar({
  sentence,
  word,
  loading,
  savedItems,
  activeId,
  onSentenceChange,
  onWordChange,
  onSubmit,
  onClear,
  onSelectSaved,
  onClearSaved,
  onOpenSettings,
}: Props) {
  return (
    <div
      className="flex flex-col h-full"
      style={{ backgroundColor: '#ffffff', borderRight: '0.5px solid #e8e7f5' }}
    >
      {/* Logo area */}
      <div className="px-5 pt-5 pb-4" style={{ borderBottom: '0.5px solid #f0eff8' }}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: '#534AB7' }}
            >
              W
            </div>
            <span className="font-semibold text-gray-800" style={{ fontSize: '15px' }}>
              WordRoot
            </span>
          </div>
          <button
            onClick={onOpenSettings}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
            aria-label="设置"
          >
            <GearIcon className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-400 ml-9">词汇认知透视</p>
      </div>

      {/* Input area */}
      <div className="px-4 py-4" style={{ borderBottom: '0.5px solid #f0eff8' }}>
        <InputArea
          sentence={sentence}
          word={word}
          loading={loading}
          onSentenceChange={onSentenceChange}
          onWordChange={onWordChange}
          onSubmit={onSubmit}
          onClear={onClear}
        />
      </div>

      {/* Saved list */}
      <div className="flex-1 px-4 py-4 overflow-hidden flex flex-col min-h-0">
        <SavedList
          items={savedItems}
          activeId={activeId}
          onSelect={onSelectSaved}
          onClear={onClearSaved}
        />
      </div>
    </div>
  );
}

function GearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
