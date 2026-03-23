import { ExportMenu } from "@/components/brainstorm/export-menu";
import { StageIndicator } from "@/components/brainstorm/stage-indicator";
import { BrainstormState } from "@/types/brainstorm";

export function SessionSidebar({
  session,
  state,
  onFinalize,
}: {
  session: {
    id: string;
    topic: string;
    objective: string;
    stage: string;
    status: string;
  };
  state: BrainstormState;
  onFinalize: (mode: "soft" | "final") => Promise<void> | void;
}) {
  return (
    <aside className="min-h-screen bg-[#efe7d8] p-5">
      <div className="flex flex-col gap-5">
        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-neutral-500">主题</div>
          <h1 className="mt-2 text-lg font-semibold text-neutral-900">{session.topic}</h1>
        </div>

        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-neutral-500">目标</div>
          <p className="mt-2 text-sm leading-6 text-neutral-700">{session.objective}</p>
        </div>

        <StageIndicator stage={session.stage} />

        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-neutral-500">完成度</div>
          <div className="mt-2 text-2xl font-semibold text-neutral-900">
            {state.meta.completionScore}%
          </div>
        </div>

        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-neutral-500">专家组</div>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-neutral-700">
            <span className="rounded-full bg-white px-3 py-1">倾听者</span>
            <span className="rounded-full bg-white px-3 py-1">追问者</span>
            <span className="rounded-full bg-white px-3 py-1">发散者</span>
            <span className="rounded-full bg-white px-3 py-1">整理者</span>
          </div>
        </div>

        <ExportMenu sessionId={session.id} onFinalize={onFinalize} />
      </div>
    </aside>
  );
}
