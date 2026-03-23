import { divergerPrompt } from "@/lib/agents/prompts/diverger";
import { inquirerPrompt } from "@/lib/agents/prompts/inquirer";
import { listenerPrompt } from "@/lib/agents/prompts/listener";
import { synthesizerPrompt } from "@/lib/agents/prompts/synthesizer";
import { basePrompt } from "@/lib/agents/prompts/base";
import { AgentRole } from "@/types/brainstorm";

export function getSystemPromptForAgent(agent: AgentRole): string {
  const promptMap: Record<AgentRole, string> = {
    listener: listenerPrompt,
    inquirer: inquirerPrompt,
    diverger: divergerPrompt,
    synthesizer: synthesizerPrompt,
  };

  return [basePrompt, promptMap[agent]].join("\n\n");
}
