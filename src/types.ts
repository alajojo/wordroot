export type Provider = 'openai' | 'anthropic' | 'google' | 'deepseek';

export interface SavedItem {
  id: string;
  word: string;
  sentence: string;
  result: string;
  timestamp: number;
}

export interface Settings {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDER_MODELS: Record<Provider, { label: string; model: string }> = {
  openai: { label: 'OpenAI (GPT-4o)', model: 'gpt-4o' },
  anthropic: { label: 'Anthropic (Claude Sonnet)', model: 'claude-sonnet-4-20250514' },
  google: { label: 'Google (Gemini 2.0 Flash)', model: 'gemini-2.0-flash' },
  deepseek: { label: 'DeepSeek (deepseek-chat)', model: 'deepseek-chat' },
};

export const DEFAULT_SETTINGS: Settings = {
  provider: 'openai',
  apiKey: '',
  model: 'gpt-4o',
};

export const STORAGE_KEYS = {
  SAVED: 'wordroot_saved',
  SETTINGS: 'wordroot_settings',
} as const;
