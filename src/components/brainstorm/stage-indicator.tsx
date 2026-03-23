const STAGE_LABELS: Record<string, string> = {
  explore: "探索",
  clarify: "澄清",
  diverge: "发散",
  converge: "收敛",
  finalize: "完成",
};

export function StageIndicator({ stage }: { stage: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-[0.16em] text-neutral-500">阶段</div>
      <div className="mt-2 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-neutral-900">
        {STAGE_LABELS[stage] ?? stage}
      </div>
    </div>
  );
}
