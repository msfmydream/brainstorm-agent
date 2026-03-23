"use client";

export function ControlBar({
  stage,
  onFinalize,
}: {
  stage: string;
  onFinalize: (mode: "soft" | "final") => Promise<void> | void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
      <div className="text-sm text-neutral-500">当前阶段：{stage}</div>
      <div className="flex gap-2">
        <button
          onClick={() => onFinalize("soft")}
          className="rounded-full border border-neutral-300 px-3 py-2 text-sm text-neutral-700"
        >
          帮我梳理
        </button>
        <button
          onClick={() => onFinalize("final")}
          className="rounded-full bg-neutral-900 px-3 py-2 text-sm text-white"
        >
          生成结果
        </button>
      </div>
    </div>
  );
}
