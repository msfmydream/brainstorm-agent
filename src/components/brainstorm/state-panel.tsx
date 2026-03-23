import { EvidenceSection } from "@/components/brainstorm/evidence-section";
import { MindmapPanel } from "@/components/brainstorm/mindmap-panel";
import { BrainstormState } from "@/types/brainstorm";

export function StatePanel({ state }: { state: BrainstormState }) {
  return (
    <aside className="min-h-screen overflow-y-auto bg-[#f7f4ee] p-4">
      <div className="flex flex-col gap-4">
        <EvidenceSection title="关键事实" items={state.facts.map((item) => item.content)} />
        <EvidenceSection title="核心问题" items={state.questions.map((item) => item.content)} />
        <EvidenceSection title="假设" items={state.hypotheses.map((item) => item.content)} />
        <EvidenceSection title="新想法" items={state.ideas.map((item) => item.content)} />
        <EvidenceSection title="洞察" items={state.insights.map((item) => item.content)} />
        <EvidenceSection title="待验证" items={state.unresolved.map((item) => item.content)} />
        <EvidenceSection title="行动项" items={state.actionItems.map((item) => item.content)} />
        <MindmapPanel state={state} />
      </div>
    </aside>
  );
}
