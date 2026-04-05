import { useRef, useEffect } from 'react';
import type { Settings, Provider } from '../types';
import { PROVIDER_MODELS } from '../types';

interface Props {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
  highlightKey?: boolean;
}

export default function SettingsModal({ settings, onChange, onClose, highlightKey }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (highlightKey) {
      keyRef.current?.focus();
    }
  }, [highlightKey]);

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) onClose();
  }

  function handleProviderChange(provider: Provider) {
    onChange({ ...settings, provider, model: PROVIDER_MODELS[provider].model });
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-start justify-end p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}
      onClick={handleOverlayClick}
    >
      <div
        className="mt-14 mr-2 w-80 rounded-xl bg-white border border-gray-200 shadow-lg"
        style={{ borderColor: '#e5e4f0' }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#f0eff8' }}>
          <span className="font-medium text-gray-800">设置</span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
            aria-label="关闭设置"
          >
            ×
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">AI 模型</label>
            <select
              value={settings.provider}
              onChange={e => handleProviderChange(e.target.value as Provider)}
              className="w-full rounded-lg border px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2"
              style={{ borderColor: '#d1cfed', backgroundColor: '#fafafa' }}
            >
              {(Object.keys(PROVIDER_MODELS) as Provider[]).map(p => (
                <option key={p} value={p}>{PROVIDER_MODELS[p].label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">API Key</label>
            <input
              ref={keyRef}
              type="password"
              value={settings.apiKey}
              onChange={e => onChange({ ...settings, apiKey: e.target.value })}
              placeholder="请输入 API Key"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                highlightKey ? 'ring-2 ring-offset-0' : ''
              }`}
              style={{
                borderColor: highlightKey ? '#534AB7' : '#d1cfed',
                backgroundColor: '#fafafa',
              }}
            />
          </div>
        </div>

        <div className="px-5 pb-4">
          <p className="text-xs text-gray-400 leading-relaxed">
            🔒 Key 仅存储在浏览器本地，不会上传至任何服务器
          </p>
        </div>
      </div>
    </div>
  );
}
