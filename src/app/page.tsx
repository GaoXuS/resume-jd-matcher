"use client";

import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  Clipboard,
  Download,
  FileText,
  Gauge,
  HelpCircle,
  Lightbulb,
  Loader2,
  RefreshCw,
  Rocket,
  Settings,
  Sparkles,
  Target,
  Upload,
  UserRound
} from "lucide-react";
import { useMemo, useState } from "react";
import { createReport, sampleJd, sampleResume } from "@/lib/mock-analysis";
import type { AnalyzeResult, MissingKeyword, PrioritySuggestion } from "@/lib/types";

type View = "input" | "results" | "suggestions";
type SuggestionTab = "rewrite" | "keywords" | "interview";

const metricLabels = [
  { key: "skillCoverage", label: "技能覆盖", icon: BriefcaseBusiness, tone: "green", detail: "已覆盖 41 / 50 项技能" },
  { key: "experienceRelevance", label: "经验相关", icon: UserRound, tone: "blue", detail: "相关经验匹配度较高" },
  { key: "keywordMatch", label: "关键词命中", icon: Target, tone: "purple", detail: "命中 22 / 30 个关键词" }
] as const;

export default function Home() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [view, setView] = useState<View>("input");
  const [activeTab, setActiveTab] = useState<SuggestionTab>("rewrite");
  const [isSampleOn, setIsSampleOn] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [showGuide, setShowGuide] = useState(false);

  const report = useMemo(() => (result ? createReport(result) : ""), [result]);
  const canAnalyze = resumeText.trim().length >= 20 && jdText.trim().length >= 20;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function fillSample() {
    const next = !isSampleOn;
    setIsSampleOn(next);
    if (next) {
      setResumeText(sampleResume);
      setJdText(sampleJd);
      setError("");
    } else {
      setResumeText("");
      setJdText("");
    }
  }

  async function analyze() {
    setError("");
    if (!canAnalyze) {
      setError("请先填写更完整的简历和 JD 内容，或打开示例模式快速体验。");
      return;
    }
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ resumeText, jdText })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        throw new Error(payload.message ?? "分析失败，请稍后再试。");
      }

      const payload = (await response.json()) as AnalyzeResult;
      setResult(payload);
      setView("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "分析失败，请稍后再试。");
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function copyText(text: string, message = "已复制") {
    await navigator.clipboard.writeText(text);
    showToast(message);
  }

  function downloadReport() {
    if (!report) return;
    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "resume-jd-match-report.md";
    link.click();
    URL.revokeObjectURL(url);
    showToast("报告已下载");
  }

  return (
    <main className="app-shell">
      {view === "input" ? (
        <InputTopbar onFillSample={fillSample} onToggleGuide={() => setShowGuide((value) => !value)} />
      ) : (
        <ResultTopbar
          view={view}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onBack={() => setView(view === "results" ? "input" : "results")}
          onCopy={() => copyText(report, "报告已复制")}
          onDownload={downloadReport}
          onReanalyze={() => setView("input")}
        />
      )}

      {view === "input" && (
        <section className="page">
          {showGuide && (
            <section className="panel pad guide-panel">
              <div>
                <h2>使用指南</h2>
                <p className="hint">当前版本用于验证核心流程：粘贴简历和 JD，查看匹配分数、缺口关键词与改写建议。</p>
              </div>
              <div className="guide-steps">
                <span className="badge blue">1. 粘贴文本</span>
                <span className="badge blue">2. 开始匹配</span>
                <span className="badge blue">3. 复制改写</span>
              </div>
            </section>
          )}
          <div className="grid input-grid">
            <InputPanel
              icon={<FileText size={25} color="#2563eb" />}
              title="1. 上传或粘贴简历"
              helper="建议使用清晰的简历版本，突出您的技能、项目经验和成果。"
              placeholder="请在此粘贴简历文本..."
              value={resumeText}
              onChange={setResumeText}
              mode="resume"
              recommendedLength={240}
            />
            <InputPanel
              icon={<BriefcaseBusiness size={25} color="#16a36a" />}
              title="2. 粘贴职位描述（JD）"
              helper="建议包含职位名称、职责、任职要求、技能要求等关键信息。"
              placeholder="请在此粘贴职位描述（JD）..."
              value={jdText}
              onChange={setJdText}
              mode="jd"
              recommendedLength={160}
            />
          </div>

          <div className="bottom-bar">
            <div className="info-strip">
              <CheckCircle2 size={24} color="#2563eb" />
              <div>
                <strong>隐私保护</strong>
                <span className="hint">当前 Demo 不保存简历，分析仅在本次会话使用。</span>
              </div>
            </div>
            <div className="info-strip">
              <Sparkles size={24} color="#475467" />
              <div>
                <strong>示例模式</strong>
                <span className="hint">使用示例简历和 JD 快速体验功能</span>
              </div>
              <button className={`switch ${isSampleOn ? "on" : ""}`} onClick={fillSample} aria-label="切换示例模式">
                <span />
              </button>
            </div>
            <button className="btn primary large full" onClick={analyze} disabled={isAnalyzing || !canAnalyze}>
              {isAnalyzing ? <Loader2 className="spin" size={22} /> : <Target size={22} />}
              {isAnalyzing ? "正在匹配" : "开始匹配"}
            </button>
          </div>

          <div className="readiness-row">
            <span className={`badge ${resumeText.trim().length >= 20 ? "green" : "gray"}`}>简历 {resumeText.trim().length}/20+</span>
            <span className={`badge ${jdText.trim().length >= 20 ? "green" : "gray"}`}>JD {jdText.trim().length}/20+</span>
            <span className={`badge ${canAnalyze ? "green" : "orange"}`}>{canAnalyze ? "可以开始匹配" : "等待完整输入"}</span>
          </div>

          {error && (
            <div className="helper" style={{ borderColor: "#ffd2cc", color: "#b42318", marginTop: 16 }}>
              <AlertTriangle size={18} />
              {error}
            </div>
          )}
          <p className="hint" style={{ textAlign: "center", marginTop: 28 }}>
            本工具仅供参考，匹配结果不代表任何官方结论或保证。
          </p>
        </section>
      )}

      {view === "results" && result && (
        <ResultsView
          result={result}
          onGoSuggestions={() => {
            setActiveTab("rewrite");
            setView("suggestions");
          }}
        />
      )}

      {view === "suggestions" && result && (
        <SuggestionsView
          result={result}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onCopyRewrite={() => copyText(result.rewriteSuggestions[0].rewritten.map((item) => `- ${item}`).join("\n"), "改写已复制")}
          onDownload={downloadReport}
        />
      )}

      {toast && <div className="copy-toast">{toast}</div>}
    </main>
  );
}

function InputTopbar({ onFillSample, onToggleGuide }: { onFillSample: () => void; onToggleGuide: () => void }) {
  return (
    <header className="topbar">
      <div className="brand">
        <h1>简历 JD 匹配评分器</h1>
        <span className="badge green">MVP</span>
      </div>
      <div className="top-actions">
        <button className="btn ghost" onClick={onToggleGuide}>
          <HelpCircle size={18} />
          使用指南
        </button>
        <button className="btn ghost" onClick={onFillSample}>
          <Clipboard size={18} />
          示例
        </button>
        <button className="btn ghost" disabled title="设置会在接入真实 AI 后开放">
          <Settings size={18} />
          设置 v0.2
        </button>
      </div>
    </header>
  );
}

function ResultTopbar({
  view,
  activeTab,
  setActiveTab,
  onBack,
  onCopy,
  onDownload,
  onReanalyze
}: {
  view: View;
  activeTab: SuggestionTab;
  setActiveTab: (tab: SuggestionTab) => void;
  onBack: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onReanalyze: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <button className="btn ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          {view === "results" ? "返回" : "返回总览"}
        </button>
        <h1>{view === "results" ? "匹配结果" : "优化建议"}</h1>
      </div>
      {view === "suggestions" && (
        <div className="tabbar" aria-label="优化建议分类">
          <TabButton id="rewrite" icon={<Clipboard size={18} />} label="经历改写" />
          <TabButton id="keywords" icon={<Target size={18} />} label="关键词" />
          <TabButton id="interview" icon={<Gauge size={18} />} label="面试准备" />
        </div>
      )}
      <div className="top-actions">
        <button className="btn" onClick={onDownload}>
          <Download size={18} />
          导出报告
        </button>
        {view === "results" && (
          <button className="btn" onClick={onCopy}>
            <Clipboard size={18} />
            复制结果
          </button>
        )}
        <button className="btn primary" onClick={onReanalyze}>
          <RefreshCw size={18} />
          重新匹配
        </button>
      </div>
    </header>
  );

  function TabButton({ id, icon, label }: { id: SuggestionTab; icon: React.ReactNode; label: string }) {
    return (
      <button className={`tab ${activeTab === id ? "active" : ""}`} onClick={() => setActiveTab(id)}>
        {icon}
        {label}
      </button>
    );
  }
}

function InputPanel({
  icon,
  title,
  helper,
  placeholder,
  value,
  onChange,
  mode,
  recommendedLength
}: {
  icon: React.ReactNode;
  title: string;
  helper: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  mode: "resume" | "jd";
  recommendedLength: number;
}) {
  const trimmedLength = value.trim().length;
  const isReady = trimmedLength >= 20;
  const isRecommended = trimmedLength >= recommendedLength;

  return (
    <section className="panel pad">
      <div className="section-title">
        <div className="left">
          {icon}
          <h2>{title}</h2>
        </div>
      </div>
      {mode === "resume" && (
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 0, marginBottom: 18 }}>
          <button className="btn" disabled style={{ borderRadius: "8px 0 0 8px" }} title="文件上传会在 v0.2 开放">
            <Upload size={18} />
            上传文件 v0.2
          </button>
          <button className="btn" style={{ borderRadius: "0 8px 8px 0" }}>
            <Clipboard size={18} />
            粘贴文本
          </button>
        </div>
      )}
      {mode === "resume" && !value ? (
        <div className="empty-state">
          <div>
            <Upload size={40} color="#2563eb" />
            <h3 style={{ marginTop: 14 }}>当前版本先支持粘贴文本</h3>
            <p className="hint">PDF/DOCX 上传会放到下一版，先把核心匹配流程跑通。</p>
          </div>
        </div>
      ) : null}
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={mode === "resume" && !value ? { marginTop: 14, minHeight: 160 } : undefined}
        maxLength={8000}
      />
      <div className="input-meta">
        <span className={`badge ${isReady ? "green" : "gray"}`}>{isReady ? "已达到最小输入" : "至少输入 20 字"}</span>
        <span className={`badge ${isRecommended ? "green" : "blue"}`}>
          {trimmedLength}/{recommendedLength}+ 建议字数
        </span>
      </div>
      <div className="helper">
        <Lightbulb size={18} color={mode === "resume" ? "#2563eb" : "#16a36a"} />
        {helper}
      </div>
    </section>
  );
}

function ResultsView({ result, onGoSuggestions }: { result: AnalyzeResult; onGoSuggestions: () => void }) {
  return (
    <section className="page">
      <div className="grid results-grid">
        <div className="grid">
          <div className="grid score-grid">
            <section className="panel pad score-card">
              <div className="score-ring" style={{ "--score": result.overallScore } as React.CSSProperties}>
                <div>
                  <strong>{result.overallScore}</strong>
                  <span>/100</span>
                </div>
              </div>
              <div>
                <p className="level">{result.level}</p>
                <p className="hint">你的简历与目标职位有较高匹配度，请优化关键缺口以提升竞争力。</p>
                <span className="badge green" style={{ marginTop: 14 }}>
                  <BarChart3 size={15} /> 超过 {result.percentile}% 的求职者
                </span>
              </div>
            </section>

            {metricLabels.map((metric) => {
              const score = result.subScores[metric.key];
              const Icon = metric.icon;
              return (
                <section className="panel pad mini-card" key={metric.key}>
                  <div className="section-title">
                    <div className="left">
                      <Icon size={24} color={metric.tone === "green" ? "#15945b" : metric.tone === "purple" ? "#7c3aed" : "#2563eb"} />
                      <h3>{metric.label}</h3>
                    </div>
                  </div>
                  <div>
                    <span className={`metric ${metric.tone}`}>{score}</span>
                    <span className="hint">/100</span>
                  </div>
                  <div className={`progress ${metric.tone}`}>
                    <span style={{ width: `${score}%` }} />
                  </div>
                  <span className="hint">{metric.detail}</span>
                </section>
              );
            })}
          </div>

          <section className="panel pad">
            <div className="section-title">
              <div className="left">
                <CheckCircle2 color="#15945b" />
                <h3>优势匹配</h3>
              </div>
            </div>
            <div className="tag-list">
              {result.matchedTags.map((tag) => (
                <span className="badge green" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <ul className="check-list">
              {result.strengths.map((item) => (
                <li key={item.label}>
                  <CheckCircle2 size={18} color="#15945b" />
                  <span>
                    <strong>{item.label}：</strong>
                    {item.detail}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel pad">
            <div className="section-title">
              <div className="left">
                <AlertTriangle color="#e27618" />
                <h3>缺口提醒</h3>
              </div>
            </div>
            <div className="tag-list">
              {result.missingKeywords.slice(0, 5).map((item) => (
                <span className="badge orange" key={item.keyword}>
                  {item.keyword}
                </span>
              ))}
            </div>
            <ul className="plain-list">
              {result.gaps.map((gap) => (
                <li key={gap}>
                  <span style={{ color: "#e27618" }}>•</span>
                  {gap}
                </li>
              ))}
            </ul>
          </section>

          <section className="panel pad">
            <div className="section-title">
              <div className="left">
                <Rocket color="#2563eb" />
                <h3>优先优化建议</h3>
              </div>
            </div>
            <SuggestionTable suggestions={result.prioritySuggestions} />
            <div className="panel-actions">
              <button className="btn primary" onClick={onGoSuggestions}>
                <Rocket size={18} />
                查看优化建议
              </button>
            </div>
          </section>
        </div>

        <aside className="sidebar">
          <MissingKeywordsPanel keywords={result.missingKeywords} />
          <section className="panel pad">
            <div className="section-title">
              <div className="left">
                <Clipboard color="#2563eb" />
                <h3>简历优化建议</h3>
              </div>
            </div>
            <ul className="rank-list">
              {result.prioritySuggestions.map((item) => (
                <li key={item.title}>
                  <span style={{ color: "#2563eb" }}>•</span>
                  <span>{item.title}</span>
                  <button className="btn ghost" onClick={onGoSuggestions} style={{ minHeight: 30, padding: "0 4px", color: "#2563eb" }}>
                    去优化
                  </button>
                </li>
              ))}
            </ul>
            <button className="btn full" style={{ marginTop: 18 }} onClick={onGoSuggestions}>
              查看全部建议
            </button>
          </section>
        </aside>
      </div>

      <div className="footer-note">
        <span>目标岗位：{result.targetRole}</span>
        <span>匹配时间：{new Date(result.generatedAt).toLocaleString("zh-CN")}</span>
        <span>结果仅供参考，请结合实际情况优化简历</span>
      </div>
    </section>
  );
}

function SuggestionTable({ suggestions }: { suggestions: PrioritySuggestion[] }) {
  return (
    <table className="suggestion-table">
      <thead>
        <tr>
          <th>优先级</th>
          <th>建议项</th>
          <th>优化建议</th>
          <th>预计提升</th>
        </tr>
      </thead>
      <tbody>
        {suggestions.map((item) => (
          <tr key={item.title}>
            <td>
              <span className={`badge ${item.priority === "高" ? "orange" : "gray"}`}>{item.priority}</span>
            </td>
            <td>{item.title}</td>
            <td>{item.advice}</td>
            <td className="gain">{item.expectedGain}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MissingKeywordsPanel({ keywords }: { keywords: MissingKeyword[] }) {
  return (
    <section className="panel pad">
      <div className="section-title">
        <div className="left">
          <h3>Top 缺失关键词</h3>
          <HelpCircle size={16} color="#98a2b3" />
        </div>
      </div>
      <ul className="rank-list">
        {keywords.slice(0, 10).map((item, index) => (
          <li key={item.keyword}>
            <span className="rank">{index + 1}</span>
            <span>{item.keyword}</span>
            <span className="miss-count">
              {item.current}/{item.target}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SuggestionsView({
  result,
  activeTab,
  setActiveTab,
  onCopyRewrite,
  onDownload
}: {
  result: AnalyzeResult;
  activeTab: SuggestionTab;
  setActiveTab: (tab: SuggestionTab) => void;
  onCopyRewrite: () => void;
  onDownload: () => void;
}) {
  const rewrite = result.rewriteSuggestions[0];

  return (
    <section className="page">
      <div className="tabbar" style={{ justifyContent: "flex-start", marginBottom: 18 }}>
        <button className={`tab ${activeTab === "rewrite" ? "active" : ""}`} onClick={() => setActiveTab("rewrite")}>
          <Clipboard size={18} />
          经历改写
        </button>
        <button className={`tab ${activeTab === "keywords" ? "active" : ""}`} onClick={() => setActiveTab("keywords")}>
          <Target size={18} />
          关键词
        </button>
        <button className={`tab ${activeTab === "interview" ? "active" : ""}`} onClick={() => setActiveTab("interview")}>
          <Gauge size={18} />
          面试准备
        </button>
      </div>

      {activeTab === "rewrite" && (
        <>
          <div className="grid suggest-grid">
            <section className="panel pad">
              <div className="section-title">
                <div className="left">
                  <h3>原简历内容（节选）</h3>
                  <span className="badge blue">待优化 1 处</span>
                </div>
                <HelpCircle size={17} color="#98a2b3" />
              </div>
              <p className="hint" style={{ marginTop: 0 }}>
                {rewrite.title}
              </p>
              <div className="resume-lines">
                {rewrite.original.map((line, index) => (
                  <div className={`resume-line ${index === 0 ? "warn" : ""}`} key={line}>
                    {line}
                  </div>
                ))}
              </div>
              <div className="helper">
                <AlertTriangle size={18} color="#e27618" />
                {rewrite.reason}
              </div>
            </section>

            <section className="panel pad">
              <div className="section-title">
                <div className="left">
                  <h3>AI 改写建议</h3>
                  <span className="badge green">已优化</span>
                </div>
                <HelpCircle size={17} color="#98a2b3" />
              </div>
              <p className="hint" style={{ marginTop: 0 }}>
                {rewrite.title}
              </p>
              <div className="resume-lines">
                {rewrite.rewritten.map((line) => (
                  <div className="resume-line good" key={line}>
                    {line}
                  </div>
                ))}
              </div>
              <div className="helper">
                <Sparkles size={18} color="#15945b" />
                改写思路：补全方法流程、量化关键结果、突出个人贡献。
              </div>
            </section>

            <aside className="sidebar">
              <section className="panel pad impact-card">
                <div className="section-title">
                  <div className="left">
                    <h3>优化影响评分</h3>
                    <HelpCircle size={16} color="#98a2b3" />
                  </div>
                </div>
                <div className="impact-score">
                  <strong>{rewrite.after.score}</strong>
                  <span>/100</span>
                  <span className="badge green">显著提升</span>
                </div>
                <p className="hint">优化后更能体现你的专业能力和业务价值。</p>
              </section>

              <section className="panel pad">
                <div className="section-title">
                  <h3>缺失关键词覆盖</h3>
                  <span className="badge blue">已覆盖 {rewrite.coveredKeywords.length}/18</span>
                </div>
                <div className="keyword-grid">
                  {rewrite.coveredKeywords.map((keyword) => (
                    <span className="badge green" key={keyword}>
                      <CheckCircle2 size={14} />
                      {keyword}
                    </span>
                  ))}
                  {rewrite.missingKeywords.map((keyword) => (
                    <span className="badge orange" key={keyword}>
                      <AlertTriangle size={14} />
                      {keyword}
                    </span>
                  ))}
                </div>
              </section>

              <section className="panel pad">
                <div className="section-title">
                  <h3>优化检查清单</h3>
                </div>
                <ul className="check-list">
                  {rewrite.checklist.map((item) => (
                    <li key={item.label}>
                      {item.done ? <CheckCircle2 size={18} color="#15945b" /> : <AlertTriangle size={18} color="#e27618" />}
                      <span>
                        <strong>{item.label}</strong>
                        <br />
                        <span className="hint">{item.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <button className="btn" onClick={onCopyRewrite}>
                  <Clipboard size={18} />
                  复制改写
                </button>
                <button className="btn primary" onClick={onDownload}>
                  <Download size={18} />
                  导出报告
                </button>
              </div>
            </aside>
          </div>

          <section className="panel pad" style={{ marginTop: 22 }}>
            <div className="section-title">
              <h3>对比效果</h3>
            </div>
            <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
              <CompareMetric label="量化结果" before={rewrite.before.quantifiedResults} after={rewrite.after.quantifiedResults} unit="处" />
              <CompareMetric label="关键词覆盖" before={rewrite.before.keywords} after={rewrite.after.keywords} unit="个" />
              <CompareMetric label="内容长度" before={rewrite.before.length} after={rewrite.after.length} unit="字" />
              <CompareMetric label="影响评分" before={rewrite.before.score} after={rewrite.after.score} unit="分" />
            </div>
          </section>
        </>
      )}

      {activeTab === "keywords" && (
        <section className="panel pad">
          <div className="section-title">
            <h3>关键词覆盖建议</h3>
            <span className="badge blue">Mock 分析</span>
          </div>
          <MissingKeywordsPanel keywords={result.missingKeywords} />
        </section>
      )}

      {activeTab === "interview" && (
        <section className="panel pad">
          <div className="section-title">
            <h3>面试准备</h3>
          </div>
          <ul className="check-list">
            {result.interviewQuestions.map((question) => (
              <li key={question}>
                <HelpCircle size={18} color="#2563eb" />
                {question}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

function CompareMetric({ label, before, after, unit }: { label: string; before: number; after: number; unit: string }) {
  return (
    <div className="panel pad" style={{ boxShadow: "none" }}>
      <strong>{label}</strong>
      <div className="metric-row" style={{ gap: 12, marginTop: 12 }}>
        <span style={{ fontSize: 24, fontWeight: 800 }}>{before}</span>
        <span className="hint">→</span>
        <span style={{ fontSize: 28, fontWeight: 900, color: "#15945b" }}>{after}</span>
        <span className="hint">{unit}</span>
      </div>
    </div>
  );
}
