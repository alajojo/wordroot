import type { Settings } from '../types';
import { buildPrompt } from './prompt';

async function callOpenAI(settings: Settings, sentence: string, word: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [{ role: 'user', content: buildPrompt(sentence, word) }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as { error?: { message?: string } })?.error?.message || response.statusText;
    if (response.status === 401) throw new Error('API Key 无效，请在设置中检查');
    if (response.status === 429) throw new Error('请求过于频繁或额度不足，请稍后再试');
    throw new Error(`OpenAI 请求失败：${msg}`);
  }

  const data = await response.json() as { choices: { message: { content: string } }[] };
  return data.choices[0].message.content;
}

async function callAnthropic(settings: Settings, sentence: string, word: string): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 1024,
      messages: [{ role: 'user', content: buildPrompt(sentence, word) }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as { error?: { message?: string } })?.error?.message || response.statusText;
    if (response.status === 401) throw new Error('API Key 无效，请在设置中检查');
    if (response.status === 429) throw new Error('请求过于频繁或额度不足，请稍后再试');
    throw new Error(`Anthropic 请求失败：${msg}`);
  }

  const data = await response.json() as { content: { type: string; text: string }[] };
  return data.content.filter(c => c.type === 'text').map(c => c.text).join('');
}

async function callGoogle(settings: Settings, sentence: string, word: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:generateContent?key=${settings.apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: buildPrompt(sentence, word) }] }],
      generationConfig: { temperature: 0.7 },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as { error?: { message?: string } })?.error?.message || response.statusText;
    if (response.status === 400 || response.status === 403) throw new Error('API Key 无效，请在设置中检查');
    if (response.status === 429) throw new Error('请求过于频繁或额度不足，请稍后再试');
    throw new Error(`Google 请求失败：${msg}`);
  }

  const data = await response.json() as {
    candidates: { content: { parts: { text: string }[] } }[];
  };
  return data.candidates[0].content.parts.map(p => p.text).join('');
}

async function callDeepSeek(settings: Settings, sentence: string, word: string): Promise<string> {
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [{ role: 'user', content: buildPrompt(sentence, word) }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as { error?: { message?: string } })?.error?.message || response.statusText;
    if (response.status === 401) throw new Error('API Key 无效，请在设置中检查');
    if (response.status === 429) throw new Error('请求过于频繁或额度不足，请稍后再试');
    throw new Error(`DeepSeek 请求失败：${msg}`);
  }

  const data = await response.json() as { choices: { message: { content: string } }[] };
  return data.choices[0].message.content;
}

export async function analyzeWord(
  settings: Settings,
  sentence: string,
  word: string
): Promise<string> {
  if (!settings.apiKey.trim()) {
    throw new Error('NO_API_KEY');
  }

  switch (settings.provider) {
    case 'openai':
      return callOpenAI(settings, sentence, word);
    case 'anthropic':
      return callAnthropic(settings, sentence, word);
    case 'google':
      return callGoogle(settings, sentence, word);
    case 'deepseek':
      return callDeepSeek(settings, sentence, word);
    default:
      throw new Error('未知的模型提供商');
  }
}
