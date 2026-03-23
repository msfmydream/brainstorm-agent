import { buildFallbackAgentOutput } from "@/lib/agents/fallback";
import { getSystemPromptForAgent } from "@/lib/agents/prompts";
import { callLlmJson } from "@/lib/llm/client";
import { agentOutputSchema } from "@/lib/validations/brainstorm";
import { AgentInput, AgentOutput, AgentRole } from "@/types/brainstorm";

function limit(items?: string[]) {
  return (items ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 3);
}

function sanitizeAgentOutput(output: AgentOutput): AgentOutput {
  return {
    ...output,
    message: output.message.trim(),
    stateUpdate: {
      facts: limit(output.stateUpdate.facts),
      questions: limit(output.stateUpdate.questions),
      hypotheses: limit(output.stateUpdate.hypotheses),
      ideas: limit(output.stateUpdate.ideas),
      insights: limit(output.stateUpdate.insights),
      decisions: limit(output.stateUpdate.decisions),
      risks: limit(output.stateUpdate.risks),
      actionItems: limit(output.stateUpdate.actionItems),
      unresolved: limit(output.stateUpdate.unresolved),
    },
  };
}

export async function runAgent(params: {
  agent: AgentRole;
  input: AgentInput;
}): Promise<AgentOutput> {
  const { agent, input } = params;
  const systemPrompt = getSystemPromptForAgent(agent);
  const userPrompt = JSON.stringify(input, null, 2);

  try {
    const raw = await callLlmJson({ systemPrompt, userPrompt });
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    const validated = agentOutputSchema.parse(parsed);

    if (validated.agent !== agent) {
      return buildFallbackAgentOutput({
        agent,
        reason: "agent_mismatch",
        input,
      });
    }

    return sanitizeAgentOutput(validated);
  } catch {
    return buildFallbackAgentOutput({
      agent,
      reason: "parse_or_validation_failed",
      input,
    });
  }
}
