import { BrainstormState } from "@/types/brainstorm";

export function MindmapPanel({ state }: { state: BrainstormState }) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">脑图预览</h3>
      <div className="text-sm text-neutral-700">
        <div className="font-medium text-neutral-900">{state.topic}</div>
        <ul className="mt-3 space-y-2">
          <li>关键事实：{state.facts.length}</li>
          <li>核心问题：{state.questions.length}</li>
          <li>假设：{state.hypotheses.length}</li>
          <li>新想法：{state.ideas.length}</li>
          <li>洞察：{state.insights.length}</li>
          <li>行动项：{state.actionItems.length}</li>
        </ul>
      </div>
    </section>
  );
}
