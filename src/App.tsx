import { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ResultPanel from './components/ResultPanel';
import SettingsModal from './components/SettingsModal';
import type { SavedItem, Settings } from './types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from './types';
import { analyzeWord } from './api';

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return DEFAULT_SETTINGS;
}

function loadSaved(): SavedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SAVED);
    if (raw) return JSON.parse(raw) as SavedItem[];
  } catch { /* ignore */ }
  return [];
}

export default function App() {
  const [sentence, setSentence] = useState('');
  const [word, setWord] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentWord, setCurrentWord] = useState('');
  const [currentSentence, setCurrentSentence] = useState('');

  const [savedItems, setSavedItems] = useState<SavedItem[]>(loadSaved);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [showSettings, setShowSettings] = useState(false);
  const [highlightKey, setHighlightKey] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  function persistSettings(s: Settings) {
    setSettings(s);
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(s));
  }

  function persistSaved(items: SavedItem[]) {
    setSavedItems(items);
    localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(items));
  }

  // Core analysis logic — takes explicit word/sentence so it can be called
  // both from the submit button and from the word-selection handler.
  const doAnalyze = useCallback(async (w: string, s: string) => {
    if (!w || !s) return;

    if (!settings.apiKey.trim()) {
      setShowSettings(true);
      setHighlightKey(true);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setActiveId(null);
    setIsSaved(false);
    setCurrentWord(w);
    setCurrentSentence(s);
    setShowMobileSidebar(false);

    try {
      const text = await analyzeWord(settings, s, w);
      setResult(text);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '未知错误';
      if (msg === 'NO_API_KEY') {
        setShowSettings(true);
        setHighlightKey(true);
        setError('请先在设置中配置 API Key');
      } else if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('network')) {
        setError('网络请求失败，请检查网络连接或 API 端点是否可访问');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [settings]);

  const handleSubmit = useCallback(() => {
    doAnalyze(word.trim(), sentence.trim());
  }, [doAnalyze, word, sentence]);

  // Clear everything back to initial state
  function handleClear() {
    setSentence('');
    setWord('');
    setResult(null);
    setError(null);
    setCurrentWord('');
    setCurrentSentence('');
    setActiveId(null);
    setIsSaved(false);
  }

  function handleSave() {
    if (!result || !currentWord) return;

    if (isSaved && activeId) {
      persistSaved(savedItems.filter(item => item.id !== activeId));
      setActiveId(null);
      setIsSaved(false);
      return;
    }

    const newItem: SavedItem = {
      id: String(Date.now()),
      word: currentWord,
      sentence: currentSentence,
      result,
      timestamp: Date.now(),
    };
    persistSaved([newItem, ...savedItems]);
    setActiveId(newItem.id);
    setIsSaved(true);
    // Auto-clear after saving so user is ready for next analysis
    handleClear();
  }

  function handleSelectSaved(item: SavedItem) {
    setCurrentWord(item.word);
    setCurrentSentence(item.sentence);
    setResult(item.result);
    setError(null);
    setActiveId(item.id);
    setIsSaved(true);
    setWord(item.word);
    setSentence(item.sentence);
    setShowMobileSidebar(false);
  }

  function handleClearSaved() {
    persistSaved([]);
    setActiveId(null);
    setIsSaved(false);
  }

  // Word-selection: only fill the word input, never auto-analyze
  useEffect(() => {
    function handleMouseUp() {
      const sel = window.getSelection()?.toString() ?? '';
      const cleaned = sel.trim().replace(/[^a-zA-Z-]/g, '');
      if (/^[a-zA-Z-]+$/.test(cleaned) && cleaned.length >= 2 && cleaned.length <= 30) {
        setWord(cleaned);
      }
    }
    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  const sidebarProps = {
    sentence,
    word,
    loading,
    savedItems,
    activeId,
    onSentenceChange: setSentence,
    onWordChange: setWord,
    onSubmit: handleSubmit,
    onClear: handleClear,
    onSelectSaved: handleSelectSaved,
    onClearSaved: handleClearSaved,
    onOpenSettings: () => { setHighlightKey(false); setShowSettings(true); },
  };

  return (
    <div className="h-screen flex overflow-hidden" style={{ backgroundColor: '#f8f8fc' }}>
      {/* Desktop sidebar — widened to 320px */}
      <div
        className="hidden md:flex flex-col flex-shrink-0 h-full overflow-hidden"
        style={{ width: '380px' }}
      >
        <Sidebar {...sidebarProps} />
      </div>

      {/* Mobile top bar */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '0.5px solid #e8e7f5' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: '#534AB7' }}
          >
            W
          </div>
          <span className="font-semibold text-gray-800 text-sm">WordRoot</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setHighlightKey(false); setShowSettings(true); }}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg"
            aria-label="设置"
          >
            <GearIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowMobileSidebar(v => !v)}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg"
            aria-label="输入"
          >
            <EditIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile sidebar drawer */}
      {showMobileSidebar && (
        <div className="md:hidden fixed inset-0 z-30 flex" style={{ top: '53px' }}>
          <div
            className="absolute inset-0 bg-black/20"
            onClick={() => setShowMobileSidebar(false)}
          />
          <div className="relative w-80 max-w-full h-full bg-white shadow-xl overflow-hidden">
            <Sidebar {...sidebarProps} />
          </div>
        </div>
      )}

      {/* Main result area */}
      <div className="flex-1 flex flex-col overflow-hidden md:pt-0 pt-[53px]">
        <ResultPanel
          word={currentWord}
          sentence={currentSentence}
          result={result}
          loading={loading}
          error={error}
          isSaved={isSaved}
          onSave={handleSave}
        />
      </div>

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onChange={persistSettings}
          onClose={() => { setShowSettings(false); setHighlightKey(false); }}
          highlightKey={highlightKey}
        />
      )}
    </div>
  );
}

function GearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function EditIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
}
