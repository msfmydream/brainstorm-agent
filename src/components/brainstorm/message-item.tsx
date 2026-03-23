import { ChatMessage } from "@/types/brainstorm";

const roleLabelMap: Record<string, string> = {
  user: "你",
  listener: "倾听者",
  inquirer: "追问者",
  diverger: "发散者",
  synthesizer: "整理者",
  system: "系统",
};

const roleClassMap: Record<string, string> = {
  user: "bg-neutral-900 text-white",
  listener: "bg-stone-100 text-stone-900",
  inquirer: "bg-amber-100 text-amber-950",
  diverger: "bg-teal-100 text-teal-950",
  synthesizer: "bg-sky-100 text-sky-950",
  system: "bg-neutral-100 text-neutral-700",
};

export function MessageItem({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[80%]">
        <div className="mb-1 text-xs text-neutral-500">
          {roleLabelMap[message.role] ?? message.role}
        </div>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-6 ${roleClassMap[message.role] ?? roleClassMap.system}`}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}
