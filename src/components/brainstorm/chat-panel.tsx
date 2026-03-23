"use client";

import { Composer } from "@/components/brainstorm/composer";
import { ControlBar } from "@/components/brainstorm/control-bar";
import { MessageList } from "@/components/brainstorm/message-list";
import { ChatMessage } from "@/types/brainstorm";

export function ChatPanel(props: {
  messages: ChatMessage[];
  stage: string;
  isPending: boolean;
  onSendMessage: (content: string) => Promise<void> | void;
  onFinalize: (mode: "soft" | "final") => Promise<void> | void;
}) {
  const { messages, stage, isPending, onSendMessage, onFinalize } = props;

  return (
    <main className="flex min-h-screen flex-col border-x border-neutral-200 bg-white">
      <ControlBar stage={stage} onFinalize={onFinalize} />
      <MessageList messages={messages} isPending={isPending} />
      <Composer onSubmit={onSendMessage} disabled={isPending} />
    </main>
  );
}
