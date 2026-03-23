import { BrainstormState } from "@/types/brainstorm";

export function createInitialState(input: {
  sessionId: string;
  topic: string;
  objective: string;
}): BrainstormState {
  return {
    sessionId: input.sessionId,
    topic: input.topic,
    objective: input.objective,
    stage: "explore",
    facts: [],
    questions: [],
    hypotheses: [],
    ideas: [],
    insights: [],
    decisions: [],
    risks: [],
    actionItems: [],
    unresolved: [],
    summary: {
      currentFocus: input.topic,
      keyThemeClusters: [],
      progressNotes: [],
    },
    mindmap: {
      nodes: [
        {
          id: `topic-${input.sessionId}`,
          label: input.topic,
          type: "topic",
        },
      ],
      edges: [],
    },
    meta: {
      turnIndex: 0,
      lastActiveAgents: [],
      completionScore: 0,
      needsClarification: false,
      readyToFinalize: false,
    },
  };
}
