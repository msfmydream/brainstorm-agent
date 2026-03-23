"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function NewBrainstormPage() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [objective, setObjective] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const response = await fetch("/api/brainstorm/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, objective }),
      });

      if (!response.ok) {
        const json = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(json?.error ?? "创建会话失败");
        return;
      }

      const json = (await response.json()) as { sessionId: string };
      router.push(`/brainstorm/${json.sessionId}`);
    });
  }

  return (
    <main className="min-h-screen bg-[#f4efe5] px-6 py-12">
      <div className="mx-auto max-w-3xl rounded-[28px] border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-neutral-500">
            Brainstorm Agent
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-neutral-900">
            开始一次项目复盘脑爆
          </h1>
          <p className="mt-3 text-sm leading-6 text-neutral-600">
            输入你想回顾的主题和目标，系统会组织多位智能专家参与脑爆、澄清和整理。
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-800">主题</label>
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="例如：复盘我去年做的推荐系统项目"
              className="w-full rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-800">
              本次目标
            </label>
            <textarea
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
              placeholder="例如：梳理关键决策、疑问和经验教训"
              rows={6}
              className="w-full resize-none rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-neutral-500"
            />
          </div>

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-2xl bg-neutral-900 px-5 py-3 text-sm text-white disabled:opacity-50"
            >
              开始脑爆
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
