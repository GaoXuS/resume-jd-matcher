import type { AnalyzeResult, SubScores } from "@/lib/types";

export const SCORE_WEIGHTS = {
  skillCoverage: 35,
  experienceRelevance: 25,
  keywordMatch: 20,
  seniorityFit: 10,
  resumeClarity: 10
} as const satisfies Record<keyof SubScores, number>;

export const SCORE_LEVELS = [
  { min: 85, label: "高度匹配", description: "可以微调后投递。" },
  { min: 70, label: "较匹配", description: "建议补强关键词和项目表达。" },
  { min: 50, label: "部分匹配", description: "需要明显改写或补充经历。" },
  { min: 0, label: "匹配较弱", description: "建议换岗位或重构简历。" }
] as const;

export type ScoreKey = keyof typeof SCORE_WEIGHTS;

export type EvidenceItem = {
  source: "resume" | "jd";
  text: string;
  reason: string;
};

export type AiAnalysisDraft = Omit<AnalyzeResult, "overallScore" | "level" | "percentile" | "generatedAt"> & {
  scoreEvidence: Record<ScoreKey, EvidenceItem[]>;
  safetyFlags: Array<{
    type: "possible_fabrication" | "insufficient_resume" | "insufficient_jd" | "sensitive_info" | "low_confidence";
    message: string;
  }>;
};

export function clampScore(score: number) {
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function computeOverallScore(subScores: SubScores) {
  const weightedTotal = Object.entries(SCORE_WEIGHTS).reduce((total, [key, weight]) => {
    return total + clampScore(subScores[key as ScoreKey]) * weight;
  }, 0);

  return Math.round(weightedTotal / 100);
}

export function getScoreLevel(score: number) {
  return SCORE_LEVELS.find((level) => score >= level.min) ?? SCORE_LEVELS[SCORE_LEVELS.length - 1];
}

export function normalizeAnalysisDraft(draft: AiAnalysisDraft): AnalyzeResult {
  const subScores = {
    skillCoverage: clampScore(draft.subScores.skillCoverage),
    experienceRelevance: clampScore(draft.subScores.experienceRelevance),
    keywordMatch: clampScore(draft.subScores.keywordMatch),
    seniorityFit: clampScore(draft.subScores.seniorityFit),
    resumeClarity: clampScore(draft.subScores.resumeClarity)
  };
  const overallScore = computeOverallScore(subScores);

  return {
    ...draft,
    subScores,
    overallScore,
    level: getScoreLevel(overallScore).label,
    percentile: Math.max(35, Math.min(90, Math.round(overallScore * 0.9))),
    generatedAt: new Date().toISOString()
  };
}

export const ANALYSIS_OUTPUT_SCHEMA = {
  name: "resume_jd_match_analysis",
  schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "targetRole",
      "subScores",
      "matchedTags",
      "strengths",
      "gaps",
      "missingKeywords",
      "prioritySuggestions",
      "rewriteSuggestions",
      "interviewQuestions",
      "scoreEvidence",
      "safetyFlags"
    ],
    properties: {
      targetRole: { type: "string" },
      subScores: {
        type: "object",
        additionalProperties: false,
        required: ["skillCoverage", "experienceRelevance", "keywordMatch", "seniorityFit", "resumeClarity"],
        properties: {
          skillCoverage: { type: "number", minimum: 0, maximum: 100 },
          experienceRelevance: { type: "number", minimum: 0, maximum: 100 },
          keywordMatch: { type: "number", minimum: 0, maximum: 100 },
          seniorityFit: { type: "number", minimum: 0, maximum: 100 },
          resumeClarity: { type: "number", minimum: 0, maximum: 100 }
        }
      },
      matchedTags: { type: "array", minItems: 3, maxItems: 10, items: { type: "string" } },
      strengths: {
        type: "array",
        minItems: 2,
        maxItems: 5,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["label", "detail"],
          properties: {
            label: { type: "string" },
            detail: { type: "string" }
          }
        }
      },
      gaps: { type: "array", minItems: 2, maxItems: 6, items: { type: "string" } },
      missingKeywords: {
        type: "array",
        minItems: 4,
        maxItems: 12,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["keyword", "current", "target", "priority"],
          properties: {
            keyword: { type: "string" },
            current: { type: "number", minimum: 0 },
            target: { type: "number", minimum: 1 },
            priority: { type: "string", enum: ["high", "medium", "low"] }
          }
        }
      },
      prioritySuggestions: {
        type: "array",
        minItems: 3,
        maxItems: 5,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["priority", "title", "advice", "expectedGain"],
          properties: {
            priority: { type: "string", enum: ["高", "中", "低"] },
            title: { type: "string" },
            advice: { type: "string" },
            expectedGain: { type: "string" }
          }
        }
      },
      rewriteSuggestions: {
        type: "array",
        minItems: 1,
        maxItems: 3,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "original", "rewritten", "reason", "coveredKeywords", "missingKeywords", "checklist", "before", "after"],
          properties: {
            title: { type: "string" },
            original: { type: "array", minItems: 1, maxItems: 6, items: { type: "string" } },
            rewritten: { type: "array", minItems: 1, maxItems: 6, items: { type: "string" } },
            reason: { type: "string" },
            coveredKeywords: { type: "array", items: { type: "string" } },
            missingKeywords: { type: "array", items: { type: "string" } },
            checklist: {
              type: "array",
              minItems: 3,
              maxItems: 6,
              items: {
                type: "object",
                additionalProperties: false,
                required: ["label", "detail", "done"],
                properties: {
                  label: { type: "string" },
                  detail: { type: "string" },
                  done: { type: "boolean" }
                }
              }
            },
            before: { $ref: "#/$defs/rewriteMetric" },
            after: { $ref: "#/$defs/rewriteMetric" }
          }
        }
      },
      interviewQuestions: { type: "array", minItems: 5, maxItems: 8, items: { type: "string" } },
      scoreEvidence: {
        type: "object",
        additionalProperties: false,
        required: ["skillCoverage", "experienceRelevance", "keywordMatch", "seniorityFit", "resumeClarity"],
        properties: {
          skillCoverage: { $ref: "#/$defs/evidenceList" },
          experienceRelevance: { $ref: "#/$defs/evidenceList" },
          keywordMatch: { $ref: "#/$defs/evidenceList" },
          seniorityFit: { $ref: "#/$defs/evidenceList" },
          resumeClarity: { $ref: "#/$defs/evidenceList" }
        }
      },
      safetyFlags: {
        type: "array",
        maxItems: 6,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["type", "message"],
          properties: {
            type: {
              type: "string",
              enum: ["possible_fabrication", "insufficient_resume", "insufficient_jd", "sensitive_info", "low_confidence"]
            },
            message: { type: "string" }
          }
        }
      }
    },
    $defs: {
      evidenceList: {
        type: "array",
        minItems: 1,
        maxItems: 5,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["source", "text", "reason"],
          properties: {
            source: { type: "string", enum: ["resume", "jd"] },
            text: { type: "string" },
            reason: { type: "string" }
          }
        }
      },
      rewriteMetric: {
        type: "object",
        additionalProperties: false,
        required: ["quantifiedResults", "keywords", "length", "score"],
        properties: {
          quantifiedResults: { type: "number", minimum: 0 },
          keywords: { type: "number", minimum: 0 },
          length: { type: "number", minimum: 0 },
          score: { type: "number", minimum: 0, maximum: 100 }
        }
      }
    }
  },
  strict: true
} as const;

export const ANALYSIS_SYSTEM_PROMPT = `你是一个谨慎的求职简历优化分析助手。

任务：根据用户提供的简历文本和目标岗位 JD，输出结构化的匹配分析草稿。

硬性边界：
1. 只能基于用户简历中已经出现的信息做分析和改写。
2. 不得编造公司、职级、证书、学校、项目、技能、年限、指标或业绩。
3. 如果为了更贴近 JD 需要补充事实，必须写成“建议补充/请确认”，不能直接写成已发生事实。
4. 匹配分数只能表达简历文本和 JD 文本的表面匹配度，不代表 HR、ATS、面试或录用结果。
5. 改写建议要保留原经历语义，优先增强动作、方法、范围、关键词和已知结果。
6. 如果简历或 JD 信息不足，必须在 safetyFlags 标记 low_confidence 或 insufficient_*。

评分维度：
- skillCoverage：必备技能覆盖，权重 35。
- experienceRelevance：经验相关度，权重 25。
- keywordMatch：关键词命中，权重 20。
- seniorityFit：年限与级别匹配，权重 10。
- resumeClarity：简历表达质量，权重 10。

输出要求：
- 使用中文。
- 建议具体、可执行、克制。
- 缺失关键词按优先级排序。
- 每个分项评分都必须有来自简历或 JD 的证据。`;

export function buildAnalysisUserPrompt(resumeText: string, jdText: string) {
  return `请分析下面这份简历和目标岗位 JD。

<resume>
${resumeText}
</resume>

<job_description>
${jdText}
</job_description>

请返回符合 schema 的结构化结果。`;
}
