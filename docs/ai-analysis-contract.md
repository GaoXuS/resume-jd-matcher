# 真实 AI 分析接口设计

版本：v0.1  
状态：第二步设计稿，暂不接真实 API。

## 目标

把当前 mock 分析升级为可接真实模型的稳定契约。核心原则是：

- 前端继续消费 `AnalyzeResult`。
- 模型先产出 `AiAnalysisDraft` 草稿。
- 服务端负责校验、归一化、计算总分和匹配等级。
- 不让模型单独决定最终总分。

## 请求接口

`POST /api/analyze`

```json
{
  "resumeText": "用户粘贴的简历文本",
  "jdText": "用户粘贴的职位描述"
}
```

输入限制：

- `resumeText` 最少 20 字，建议 240 字以上。
- `jdText` 最少 20 字，建议 160 字以上。
- MVP 阶段只处理纯文本，不解析 PDF/DOCX。
- 默认不存储简历和 JD。

## 推荐处理流程

```mermaid
flowchart TD
    A["接收 resumeText / jdText"] --> B["基础校验与长度限制"]
    B --> C["调用 AI 输出 AiAnalysisDraft"]
    C --> D["服务端校验结构和安全标记"]
    D --> E["服务端 clamp 分项评分"]
    E --> F["按固定权重计算 overallScore"]
    F --> G["生成 level / percentile / generatedAt"]
    G --> H["返回 AnalyzeResult"]
```

## 评分权重

| 维度 | 权重 | 说明 |
|---|---:|---|
| `skillCoverage` | 35 | JD 明确要求的技能是否在简历中出现，并有经历支撑 |
| `experienceRelevance` | 25 | 项目、岗位职责、行业背景与 JD 是否相关 |
| `keywordMatch` | 20 | JD 高频关键词、ATS 关键词和表达是否命中 |
| `seniorityFit` | 10 | 年限、岗位级别和职责复杂度是否接近 |
| `resumeClarity` | 10 | 是否有量化结果、动作动词、清晰结构 |

服务端计算：

```ts
overallScore =
  skillCoverage * 0.35 +
  experienceRelevance * 0.25 +
  keywordMatch * 0.2 +
  seniorityFit * 0.1 +
  resumeClarity * 0.1
```

等级：

- 85-100：高度匹配
- 70-84：较匹配
- 50-69：部分匹配
- 0-49：匹配较弱

## 输出契约

代码契约位于：

`src/lib/analysis-contract.ts`

关键对象：

- `ANALYSIS_OUTPUT_SCHEMA`：模型结构化输出 schema。
- `ANALYSIS_SYSTEM_PROMPT`：系统提示词和安全边界。
- `buildAnalysisUserPrompt()`：用户输入包装。
- `normalizeAnalysisDraft()`：服务端归一化草稿。
- `computeOverallScore()`：固定权重总分计算。

模型输出草稿不包含：

- `overallScore`
- `level`
- `percentile`
- `generatedAt`

这些字段由服务端生成，避免模型自由发挥。

## 安全边界

提示词和后端都要坚持：

- 不编造用户没有提供的经历。
- 不新增虚假公司、职级、证书、学校、技能、年限。
- 不把建议补充的内容写成已经发生的事实。
- 不承诺通过 ATS、HR 筛选、面试或录用。
- 信息不足时要降低置信度，并返回 `safetyFlags`。

`safetyFlags` 类型：

- `possible_fabrication`
- `insufficient_resume`
- `insufficient_jd`
- `sensitive_info`
- `low_confidence`

## 后续接入步骤

1. 在 `/api/analyze` 中判断是否启用真实 AI。
2. 有 `OPENAI_API_KEY` 且 `ANALYSIS_PROVIDER=openai` 时调用真实模型。
3. 模型返回 `AiAnalysisDraft`。
4. 使用 `normalizeAnalysisDraft()` 生成 `AnalyzeResult`。
5. 失败时回退到 mock 分析，保证 Demo 可用。

## 第一批质量测试建议

至少准备 5 组样本：

- 应届生简历 + 初级岗位 JD
- 转行简历 + 目标岗位 JD
- 1-3 年经验简历 + 匹配岗位 JD
- 技能明显不匹配简历 + 高要求 JD
- 英文/中英混合简历 + 英文 JD

每组观察：

- 分数是否符合直觉。
- 缺失关键词是否来自 JD。
- 改写是否没有虚构事实。
- 优先建议是否真的可执行。
