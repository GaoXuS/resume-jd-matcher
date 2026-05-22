# 简历 JD 匹配评分器

一个用于验证需求的 MVP Demo。当前版本使用 mock 分析结果，后续可以把 `src/app/api/analyze/route.ts` 替换为真实 AI 分析逻辑。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## 当前能力

- 粘贴简历和 JD
- 示例模式自动填充
- mock 匹配分数和分项评分
- 优势、缺口关键词、优先建议
- 经历改写、关键词、面试准备三个视图
- 复制报告和下载 Markdown 报告

## 真实 AI 接入准备

- 分析接口契约见 `docs/ai-analysis-contract.md`
- 评分权重、结构化输出 schema 和提示词边界见 `src/lib/analysis-contract.ts`
- 当前 `/api/analyze` 仍使用 mock 输出；后续接入真实模型时应让模型输出 `AiAnalysisDraft`，再由服务端归一化为 `AnalyzeResult`
