export type SubScores = {
  skillCoverage: number;
  experienceRelevance: number;
  keywordMatch: number;
  seniorityFit: number;
  resumeClarity: number;
};

export type Strength = {
  label: string;
  detail: string;
};

export type MissingKeyword = {
  keyword: string;
  current: number;
  target: number;
  priority: "high" | "medium" | "low";
};

export type PrioritySuggestion = {
  priority: "高" | "中" | "低";
  title: string;
  advice: string;
  expectedGain: string;
};

export type RewriteSuggestion = {
  title: string;
  original: string[];
  rewritten: string[];
  reason: string;
  coveredKeywords: string[];
  missingKeywords: string[];
  checklist: Array<{
    label: string;
    detail: string;
    done: boolean;
  }>;
  before: {
    quantifiedResults: number;
    keywords: number;
    length: number;
    score: number;
  };
  after: {
    quantifiedResults: number;
    keywords: number;
    length: number;
    score: number;
  };
};

export type AnalyzeResult = {
  targetRole: string;
  overallScore: number;
  level: string;
  percentile: number;
  subScores: SubScores;
  matchedTags: string[];
  strengths: Strength[];
  gaps: string[];
  missingKeywords: MissingKeyword[];
  prioritySuggestions: PrioritySuggestion[];
  rewriteSuggestions: RewriteSuggestion[];
  interviewQuestions: string[];
  generatedAt: string;
};

export type AnalyzeRequest = {
  resumeText: string;
  jdText: string;
};
