"use client";

import { FormEvent, useState } from "react";

export function Composer({
  onSubmit,
  disabled,
}: {
  onSubmit: (content: string) => Promise<void> | void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const content = value.trim();
    if (!content || disabled) return;

    setValue("");
    await onSubmit(content);
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-neutral-200 bg-white p-4">
      <div className="mx-auto flex max-w-3xl items-end gap-3">
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="继续说出你的回忆、疑问和想法..."
          rows={4}
          className="min-h-[104px] flex-1 resize-none rounded-2xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-neutral-500"
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled}
          className="rounded-2xl bg-neutral-900 px-4 py-3 text-sm text-white disabled:opacity-50"
        >
          发送
        </button>
      </div>
    </form>
  );
}
