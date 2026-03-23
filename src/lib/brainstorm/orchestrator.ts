import {
  AgentInput,
  AgentRole,
  BrainstormState,
  ChatMessage,
} from "@/types/brainstorm";

const VAGUE_TOKENS = ["好像", "可能", "记不清", "不确定", "我怀疑", "似乎", "大概"];

export function decideNextAgents(
  state: BrainstormState,
  recentMessages: ChatMessage[],
): AgentRole[] {
  const lastUserMessage = [...recentMessages]
    .reverse()
    .find((message) => message.role === "user");
  const content = lastUserMessage?.content ?? "";
  const hasVagueSignal = VAGUE_TOKENS.some((token) => content.includes(token));
  const unresolvedCount = state.unresolved.filter((item) => !item.resolved).length;

  switch (state.stage) {
    case "explore":
      return hasVagueSignal || unresolvedCount >= 3
        ? ["listener", "inquirer"]
        : ["listener"];
    case "clarify":
      return state.facts.length < 4 || hasVagueSignal
        ? ["inquirer"]
        : ["listener", "synthesizer"];
    case "diverge":
      return state.ideas.length < 4
        ? ["diverger"]
        : ["diverger", "synthesizer"];
    case "converge":
      return ["synthesizer"];
    case "finalize":
      return ["synthesizer"];
    default:
      return ["listener"];
  }
}

function buildAgentTask(agent: AgentRole, state: BrainstormState) {
  switch (agent) {
    case "listener":
      return {
        goal: "准确吸收用户最近表达的内容，提炼事实、疑问和模糊点。",
        constraints: ["避免给过多建议", "保持简洁", "优先理解准确性"],
        focus: [state.topic],
      };
    case "inquirer":
      return {
        goal: "找出当前最关键的信息缺口，并提出少量高价值问题。",
        constraints: ["最多提3个问题", "问题必须具体", "避免重复提问"],
        focus: ["背景", "决策原因", "结果影响"],
      };
    case "diverger":
      return {
        goal: "基于现有上下文提出新的分析视角、潜在根因和关联方向。",
        constraints: ["最多提出4个方向", "明确区分事实和假设", "不要给最终结论"],
        focus: ["盲点", "新角度", "潜在风险"],
      };
    case "synthesizer":
      return {
        goal: "把当前讨论整理为结构化结果，并推动收敛。",
        constraints: ["不要编造信息", "突出事实/问题/假设的区分", "适合脑图和文档导出"],
        focus: ["归类", "阶段总结", "待验证项"],
      };
  }
}

export function buildAgentInput(params: {
  agent: AgentRole;
  state: BrainstormState;
  recentMessages: ChatMessage[];
}): AgentInput {
  const { agent, state, recentMessages } = params;

  return {
    session: {
      topic: state.topic,
      objective: state.objective,
      stage: state.stage,
      turnIndex: state.meta.turnIndex + 1,
    },
    recentMessages: recentMessages.slice(-12),
    stateSnapshot: state,
    agentTask: buildAgentTask(agent, state),
  };
}

export function decideNextStage(state: BrainstormState) {
  const unresolvedCount = state.unresolved.filter((item) => !item.resolved).length;

  if (state.stage === "explore") {
    return state.questions.length >= 3 ? "clarify" : "explore";
  }

  if (state.stage === "clarify") {
    return state.facts.length >= 4 && unresolvedCount <= 3
      ? "diverge"
      : "clarify";
  }

  if (state.stage === "diverge") {
    return state.ideas.length >= 3 ? "converge" : "diverge";
  }

  if (state.stage === "converge") {
    return state.insights.length >= 3 && unresolvedCount <= 2
      ? "finalize"
      : "converge";
  }

  return "finalize";
}
