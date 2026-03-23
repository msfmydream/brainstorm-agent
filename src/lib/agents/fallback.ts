import { AgentInput, AgentOutput, AgentRole } from "@/types/brainstorm";

export function buildFallbackAgentOutput(params: {
  agent: AgentRole;
  reason: string;
  input: AgentInput;
}): AgentOutput {
  const { agent, input } = params;
  const lastUserMessage =
    [...input.recentMessages].reverse().find((message) => message.role === "user")
      ?.content ?? "";

  switch (agent) {
    case "listener":
      return {
        agent,
        message:
          "我先帮你收束一下：你已经给出了几个有价值的线索，但其中还有一些关键背景和判断依据没有完全展开。",
        stateUpdate: {
          unresolved: lastUserMessage ? [trimText(lastUserMessage, 120)] : [],
        },
        mindmapUpdate: { addNodes: [], addEdges: [] },
        control: {
          suggestedNextStage: "clarify",
          suggestedNextAgents: ["inquirer"],
          confidence: 0.35,
        },
      };
    case "inquirer":
      return {
        agent,
        message:
          "现在最值得补的是关键信息缺口。你可以先回忆一下当时你的角色、关键决策发生在什么阶段，以及最终结果主要体现在哪些方面。",
        stateUpdate: {
          questions: [
            "当时你在项目中的具体角色是什么？",
            "关键决策主要发生在哪个阶段？",
            "项目结果主要体现在哪些方面？",
          ],
        },
        mindmapUpdate: { addNodes: [], addEdges: [] },
        control: {
          suggestedNextStage: "clarify",
          suggestedNextAgents: ["listener"],
          confidence: 0.4,
        },
      };
    case "diverger":
      return {
        agent,
        message:
          "我们可以先从三个方向展开：技术方案是否匹配当时复杂度、协作方式是否影响了判断，以及你现在的回忆里是否混入了后见之明。",
        stateUpdate: {
          hypotheses: [
            "技术方案可能与当时的实际复杂度不匹配。",
            "团队协作或沟通方式可能影响了关键判断。",
            "当前复盘视角可能受到后见之明影响。",
          ],
          ideas: ["按时间线回忆关键决策点。", "把技术问题和组织问题分开梳理。"],
        },
        mindmapUpdate: { addNodes: [], addEdges: [] },
        control: {
          suggestedNextStage: "converge",
          suggestedNextAgents: ["synthesizer"],
          confidence: 0.38,
        },
      };
    case "synthesizer":
      return {
        agent,
        message:
          "我先做一个保守整理：目前已经出现了若干线索，但还不足以形成强结论，更适合先归纳成事实、问题和待验证项三部分。",
        stateUpdate: {
          insights: ["当前信息更适合先做结构化归类，而不是直接下结论。"],
          unresolved: ["仍需补充关键背景、决策原因和结果细节。"],
        },
        mindmapUpdate: {
          addNodes: [
            { label: "关键事实", type: "cluster" },
            { label: "核心问题", type: "cluster" },
            { label: "待验证事项", type: "cluster" },
          ],
          addEdges: [],
        },
        control: {
          suggestedNextStage: "clarify",
          suggestedNextAgents: ["inquirer"],
          confidence: 0.42,
        },
      };
  }
}

function trimText(text: string, max: number) {
  return text.length <= max ? text : `${text.slice(0, max)}...`;
}
