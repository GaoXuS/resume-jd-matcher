import type { AnalyzeResult } from "@/lib/types";
import { computeOverallScore, getScoreLevel } from "@/lib/analysis-contract";

const keywordBank = [
  "深度学习",
  "MLOps",
  "TensorFlow",
  "模型部署",
  "大数据处理",
  "数据治理",
  "指标体系",
  "特征工程",
  "Flink",
  "数据质量"
];

function includesAny(text: string, words: string[]) {
  return words.some((word) => text.toLowerCase().includes(word.toLowerCase()));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function createMockAnalysis(resumeText: string, jdText: string): AnalyzeResult {
  const combined = `${resumeText}\n${jdText}`;
  const isProduct = includesAny(combined, ["产品", "PRD", "需求", "用户", "迭代"]);
  const isData = includesAny(combined, ["数据", "SQL", "Python", "分析", "指标"]);
  const isAi = includesAny(combined, ["机器学习", "深度学习", "模型", "AI", "算法"]);

  const targetRole = isProduct ? "产品经理" : isAi ? "算法/数据分析师" : "数据分析师";
  const skillCoverage = clamp(62 + (isData ? 16 : 0) + (isAi ? 7 : 0), 55, 91);
  const experienceRelevance = clamp(60 + (isProduct ? 14 : 0) + (isData ? 10 : 0), 52, 88);
  const keywordMatch = clamp(56 + (isAi ? 9 : 0) + (isData ? 8 : 0), 50, 84);
  const seniorityFit = clamp(68 + (resumeText.length > 500 ? 8 : 0), 58, 86);
  const resumeClarity = clamp(58 + (/\d+%|\d+ 个|\d+ 年|\d+\+/.test(resumeText) ? 12 : 0), 48, 82);
  const subScores = {
    skillCoverage,
    experienceRelevance,
    keywordMatch,
    seniorityFit,
    resumeClarity
  };
  const overallScore = computeOverallScore(subScores);

  const matchedTags = isProduct
    ? ["需求分析", "产品规划", "项目管理", "用户调研", "跨部门协作", "数据分析"]
    : ["Python", "SQL", "数据分析", "机器学习", "数据可视化", "项目经验"];

  const missingKeywords = keywordBank.map((keyword, index) => ({
    keyword,
    current: index === 7 ? 1 : 0,
    target: index < 3 ? 5 - index : index < 7 ? 4 - (index % 2) : 3,
    priority: index < 3 ? "high" : index < 7 ? "medium" : "low"
  })) as AnalyzeResult["missingKeywords"];

  const productRewrite = {
    title: "产品经理 | 某某科技",
    original: [
      "负责产品需求分析和文档撰写，跟进项目进度。",
      "与设计、开发团队协作，推动产品上线。",
      "收集用户反馈，持续优化产品体验。",
      "参与产品规划，输出产品方案。"
    ],
    rewritten: [
      "主导需求分析与方案设计，输出 PRD/需求文档 20+ 份，覆盖用户端与管理后台，明确功能范围与优先级，推动 6 个核心项目按期上线。",
      "跨部门协同设计、开发与测试，建立需求评审与进度跟踪机制，项目平均交付周期缩短 20%。",
      "通过用户调研与数据分析定位关键问题，推动 12 项产品优化，核心功能使用率提升 25%。",
      "参与产品路线图规划，结合市场与用户需求制定迭代计划，驱动产品 3 个版本迭代，DAU 提升 30%。"
    ],
    reason: "原描述较笼统，缺少具体贡献、方法和量化结果。改写后更突出业务目标、跨部门协作和可验证成果。",
    coveredKeywords: ["用户增长", "数据分析", "需求分析", "产品规划", "项目管理", "跨部门协作", "产品迭代", "用户调研"],
    missingKeywords: ["商业化", "ROI", "A/B 测试", "竞品分析"],
    checklist: [
      { label: "使用了量化结果", detail: "包含具体数字和百分比", done: true },
      { label: "突出个人贡献", detail: "明确你的角色和影响", done: true },
      { label: "结构更清晰", detail: "逻辑更清楚，层次分明", done: true },
      { label: "补充业务背景", detail: "建议补充项目背景和目标", done: false }
    ],
    before: { quantifiedResults: 1, keywords: 6, length: 28, score: 52 },
    after: { quantifiedResults: 4, keywords: 12, length: 158, score: 86 }
  };

  const dataRewrite = {
    title: "数据分析师 | 某某科技",
    original: [
      "负责业务数据分析，支持运营团队完成日报和专题分析。",
      "使用 SQL 查询数据，制作数据看板。",
      "参与用户增长项目，输出分析结论。"
    ],
    rewritten: [
      "负责用户增长与转化链路分析，使用 SQL/Python 搭建核心指标口径，沉淀 15+ 个业务看板，支撑运营团队日常决策。",
      "围绕拉新、激活、留存场景开展专题分析，定位 3 个关键流失节点，推动实验方案落地，次月转化率提升 12%。",
      "与产品和运营协作建立数据复盘机制，输出周度分析报告和行动建议，提升活动策略迭代效率。"
    ],
    reason: "原描述能看出数据经验，但缺少业务场景、分析方法和结果。改写后更贴近 JD 里的指标、增长和决策支持关键词。",
    coveredKeywords: ["SQL", "Python", "指标体系", "数据看板", "用户增长", "转化分析", "业务分析", "数据复盘"],
    missingKeywords: ["Flink", "数据治理", "特征工程", "MLOps"],
    checklist: [
      { label: "补足业务场景", detail: "明确分析服务的业务目标", done: true },
      { label: "加入工具关键词", detail: "覆盖 SQL/Python/看板", done: true },
      { label: "增加量化结果", detail: "说明结果变化", done: true },
      { label: "避免虚构经历", detail: "需要用真实项目替换示例数字", done: false }
    ],
    before: { quantifiedResults: 1, keywords: 5, length: 26, score: 55 },
    after: { quantifiedResults: 4, keywords: 12, length: 132, score: 84 }
  };

  const rewrite = isProduct ? productRewrite : dataRewrite;

  return {
    targetRole,
    overallScore,
    level: getScoreLevel(overallScore).label,
    percentile: overallScore >= 78 ? 72 : 58,
    subScores,
    matchedTags,
    strengths: [
      { label: "核心技能有基础覆盖", detail: "简历中已经出现目标岗位需要的主要工具、业务场景或协作经验。" },
      { label: "项目经验可以承接 JD", detail: "已有经历能够映射到岗位职责，但需要把贡献和结果写得更具体。" },
      { label: "表达结构可优化空间大", detail: "通过补充动作、方法、指标和结果，分数仍有明显提升空间。" }
    ],
    gaps: [
      "缺少与高优先级关键词直接对应的项目证明。",
      "部分经历偏职责罗列，未突出方法、范围和量化结果。",
      "对业务指标、数据治理或模型部署类经验描述不足。",
      "建议补充 1-2 个能代表岗位能力的重点项目。"
    ],
    missingKeywords,
    prioritySuggestions: [
      {
        priority: "高",
        title: isProduct ? "补充产品增长项目经验" : "补充深度学习相关项目经验",
        advice: isProduct
          ? "围绕用户增长、转化率、留存等指标补充项目目标、动作和结果。"
          : "补充 TensorFlow/PyTorch 的项目实践，突出模型训练与评估过程。",
        expectedGain: "+10 ~ 15 分"
      },
      {
        priority: "高",
        title: isProduct ? "加入数据驱动决策证据" : "补充模型部署与运维经验",
        advice: isProduct
          ? "把用户调研、漏斗分析、A/B 测试或指标复盘写进项目经历。"
          : "补充模型部署、监控、版本管理等相关经验，例如 Docker、MLflow。",
        expectedGain: "+8 ~ 12 分"
      },
      {
        priority: "中",
        title: isProduct ? "强化跨部门协作表达" : "补充大数据处理能力",
        advice: isProduct
          ? "说明你如何推动设计、研发、测试和业务方对齐目标。"
          : "补充使用 Spark/Hive/Flink 等大数据工具的项目经验。",
        expectedGain: "+5 ~ 8 分"
      }
    ],
    rewriteSuggestions: [rewrite],
    interviewQuestions: [
      `请介绍一个最能体现你胜任${targetRole}的项目。`,
      "你如何判断一个需求或分析结论的优先级？",
      "如果 JD 中要求的关键技能你经验不足，你会如何补齐？",
      "你过往项目里最有说服力的量化结果是什么？",
      "请举例说明你如何和跨职能团队协作推动结果。"
    ],
    generatedAt: new Date().toISOString()
  };
}

export const sampleResume = `产品经理 | 某某科技
2022.06 - 至今

- 负责产品需求分析和文档撰写，跟进项目进度。
- 与设计、开发团队协作，推动产品上线。
- 收集用户反馈，持续优化产品体验。
- 参与产品规划，输出产品方案。

数据分析项目
- 使用 SQL 分析用户行为数据，支持运营活动复盘。
- 输出数据看板，帮助团队观察核心指标变化。`;

export const sampleJd = `岗位：产品经理（增长方向）

职责：
- 负责用户增长、转化和留存相关产品规划，输出 PRD 和需求文档。
- 结合用户调研、数据分析和竞品分析，定位业务机会并推动产品迭代。
- 与设计、研发、运营、数据团队协作，推动项目按期上线。
- 建立核心指标体系，持续跟踪 DAU、转化率、留存率和 ROI。

要求：
- 2 年以上互联网产品经验，具备数据分析能力。
- 熟悉 SQL、A/B 测试、用户增长、需求分析和项目管理。
- 有跨部门协作经验，能清晰表达产品方案和优先级。`;

export function createReport(result: AnalyzeResult) {
  const rewrite = result.rewriteSuggestions[0];

  return `# 简历/JD 匹配报告

目标岗位：${result.targetRole}
匹配分数：${result.overallScore}/100
匹配等级：${result.level}

## 分项评分
- 技能覆盖：${result.subScores.skillCoverage}/100
- 经验相关：${result.subScores.experienceRelevance}/100
- 关键词命中：${result.subScores.keywordMatch}/100
- 年限与级别：${result.subScores.seniorityFit}/100
- 简历表达质量：${result.subScores.resumeClarity}/100

## 优势
${result.strengths.map((item) => `- ${item.label}：${item.detail}`).join("\n")}

## 缺口
${result.gaps.map((item) => `- ${item}`).join("\n")}

## 缺失关键词
${result.missingKeywords
  .slice(0, 10)
  .map((item) => `- ${item.keyword}：当前 ${item.current}/${item.target}`)
  .join("\n")}

## 优先修改建议
${result.prioritySuggestions
  .map((item, index) => `${index + 1}. 【${item.priority}】${item.title}：${item.advice}（预计提升 ${item.expectedGain}）`)
  .join("\n")}

## 推荐改写
${rewrite.title}

原文：
${rewrite.original.map((item) => `- ${item}`).join("\n")}

建议改写：
${rewrite.rewritten.map((item) => `- ${item}`).join("\n")}

改写理由：
${rewrite.reason}

## 面试准备
${result.interviewQuestions.map((item, index) => `${index + 1}. ${item}`).join("\n")}

---
本报告仅用于简历优化参考，不代表企业筛选结果或录用承诺。`;
}
