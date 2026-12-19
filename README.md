# 木鱼 Burn The Chat

实时敲木鱼 + DeepSeek 流式 + OpenUI Lang 动态生成界面。

## 运行

```bash
npm install
npm run dev
```

服务默认跑在 http://localhost:5173

## 模型

- 使用 DeepSeek Chat (deepseek-chat)
- API Key 在 .env 中: DEEPSEEK_API_KEY
- Vite proxy 把 /api 转发到 https://api.deepseek.com 并带 Authorization

## OpenUI

- 使用 @openuidev/react-ui 和 @openuidev/react-lang
- 模型输出 OpenUI Lang 格式，Renderer 实时渲染 Metric、图表、按钮等

## 功能

- localStorage 持久化：功德数、敲击记录、当前主题刷新不丢
- 小票：每次敲击后底部生成小票，记录时间、主题、模型输出摘要
- 换主题重生成：切换禅意水墨 / 赛博朋克 等主题，自动触发新 prompt 让模型重画界面
- 流式输出：真实 SSE 流式，边吐边渲染

## 开发

敲木鱼按钮触发 fetch -> 模型流式 -> Renderer 渲染 -> 自动存 localStorage -> 生成小票

主题按钮循环切换 5 种风格并可选自动重生成。

## 构建

```bash
npm run build
```

dist/ 里是生产包，可部署。

## 注意

- 需有效 DeepSeek Key
- 浏览器需支持 fetch + ReadableStream
- 仅供学习和赛博木鱼娱乐

—— Caden 2026-12-18
