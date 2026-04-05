# WordRoot — 词汇认知透视应用

帮助中文英语学习者掌握常见词汇的认知根意象，建立大脑中的"画面感"，从而举一反三。

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
npm run preview
```

## 使用说明

1. 点击右上角齿轮图标，选择 AI 模型并输入对应的 API Key
2. 在左侧输入包含目标词汇的英文句子
3. 在词汇输入框填写要分析的词（如 over、get、of 等）
4. 点击「分析」或按 ⌘+Enter，即可获得三段式认知意象分析
5. 点击「收藏」保存分析结果，左侧列表可回看历史记录

## 支持的 AI 模型

| 模型商 | 模型 |
|--------|------|
| OpenAI | GPT-4o |
| Anthropic | Claude Sonnet |
| Google | Gemini 2.0 Flash |
| DeepSeek | deepseek-chat |

> API Key 仅存储在浏览器本地 localStorage，不会上传至任何服务器。
