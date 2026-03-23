"use client";

export function ExportMenu({
  sessionId,
  onFinalize,
}: {
  sessionId: string;
  onFinalize: (mode: "soft" | "final") => Promise<void> | void;
}) {
  function handleDownload(type: "markdown" | "mindmap") {
    const url = `/api/brainstorm/sessions/${sessionId}/export?type=${type}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={() => onFinalize("final")}
        className="rounded-2xl bg-neutral-900 px-4 py-3 text-sm text-white"
      >
        生成最终结果
      </button>
      <button
        onClick={() => handleDownload("markdown")}
        className="rounded-2xl border border-neutral-300 px-4 py-3 text-sm text-neutral-700"
      >
        导出 Markdown
      </button>
      <button
        onClick={() => handleDownload("mindmap")}
        className="rounded-2xl border border-neutral-300 px-4 py-3 text-sm text-neutral-700"
      >
        导出脑图 JSON
      </button>
    </div>
  );
}
