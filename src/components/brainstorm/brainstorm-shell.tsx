"use client";

import { useEffect, useState, useTransition } from "react";

import { ChatPanel } from "@/components/brainstorm/chat-panel";
import { SessionSidebar } from "@/components/brainstorm/session-sidebar";
import { StatePanel } from "@/components/brainstorm/state-panel";
import { BrainstormState, ChatMessage } from "@/types/brainstorm";

type SessionDto = {
  id: string;
  topic: string;
  objective: string;
  stage: string;
  status: string;
};

type SessionDetailResponse = {
  session: SessionDto;
  messages: ChatMessage[];
  state: BrainstormState;
};

export function BrainstormShell({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<SessionDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    void loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  async function loadSession() {
    setError(null);

    const response = await fetch(`/api/brainstorm/sessions/${sessionId}`);
    if (!response.ok) {
      setError("加载会话失败");
      return;
    }

    const json = (await response.json()) as SessionDetailResponse;
    setData(json);
  }

  async function handleSendMessage(content: string) {
    if (!data) return;

    const optimisticMessage: ChatMessage = {
      id: `optimistic-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      turnIndex: data.state.meta.turnIndex + 1,
    };

    setData({
      ...data,
      messages: [...data.messages, optimisticMessage],
    });

    startTransition(async () => {
      const response = await fetch(`/api/brainstorm/sessions/${sessionId}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        setError("发送消息失败");
        await loadSession();
        return;
      }

      await loadSession();
    });
  }

  async function handleFinalize(mode: "soft" | "final") {
    const response = await fetch(`/api/brainstorm/sessions/${sessionId}/finalize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
    });

    if (!response.ok) {
      setError("生成总结失败");
      return;
    }

    await loadSession();
  }

  if (error) {
    return <div className="p-6 text-sm text-red-600">{error}</div>;
  }

  if (!data || !data.state) {
    return <div className="p-6 text-sm text-neutral-500">加载中...</div>;
  }

  return (
    <div className="grid min-h-screen grid-cols-[260px_minmax(0,1fr)_340px] bg-neutral-50">
      <SessionSidebar
        session={data.session}
        state={data.state}
        onFinalize={handleFinalize}
      />
      <ChatPanel
        messages={data.messages}
        stage={data.session.stage}
        isPending={isPending}
        onSendMessage={handleSendMessage}
        onFinalize={handleFinalize}
      />
      <StatePanel state={data.state} />
    </div>
  );
}
