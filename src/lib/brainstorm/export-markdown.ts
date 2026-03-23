import { BrainstormState, EvidenceItem } from "@/types/brainstorm";

function toBulletList(items: EvidenceItem[]) {
  if (items.length === 0) return "- 暂无";
  return items.map((item) => `- ${item.content}`).join("\n");
}

function buildDiscussionSummary(state: BrainstormState) {
  const parts = [
    `当前围绕“${state.topic}”已经沉淀出 ${state.facts.length} 条事实、${state.questions.length} 个核心问题、${state.ideas.length} 个新想法和 ${state.insights.length} 条洞察。`,
  ];

  if (state.unresolved.length > 0) {
    parts.push(`目前仍有 ${state.unresolved.length} 个待验证点。`);
  }

  return parts.join("");
}

export function generateMarkdown(state: BrainstormState) {
  return [
    "# 脑爆主题",
    state.topic,
    "",
    "# 本次目标",
    state.objective,
    "",
    "# 讨论摘要",
    buildDiscussionSummary(state),
    "",
    "# 关键事实",
    toBulletList(state.facts),
    "",
    "# 核心问题",
    toBulletList(state.questions),
    "",
    "# 重要假设",
    toBulletList(state.hypotheses),
    "",
    "# 新观点与启发",
    toBulletList([...state.ideas, ...state.insights]),
    "",
    "# 当前结论",
    toBulletList(state.decisions.length > 0 ? state.decisions : state.insights),
    "",
    "# 待验证事项",
    toBulletList(state.unresolved),
    "",
    "# 后续行动建议",
    toBulletList(state.actionItems),
    "",
  ].join("\n");
}
