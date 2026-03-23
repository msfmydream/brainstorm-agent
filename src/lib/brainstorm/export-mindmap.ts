import { BrainstormState, ExportedMindmap } from "@/types/brainstorm";

export function generateMindmapExport(state: BrainstormState): ExportedMindmap {
  return {
    topic: state.topic,
    children: [
      {
        label: "关键事实",
        children: state.facts.map((item) => ({ label: item.content })),
      },
      {
        label: "核心问题",
        children: state.questions.map((item) => ({ label: item.content })),
      },
      {
        label: "假设",
        children: state.hypotheses.map((item) => ({ label: item.content })),
      },
      {
        label: "新想法",
        children: state.ideas.map((item) => ({ label: item.content })),
      },
      {
        label: "洞察",
        children: state.insights.map((item) => ({ label: item.content })),
      },
      {
        label: "行动项",
        children: state.actionItems.map((item) => ({ label: item.content })),
      },
    ],
  };
}
