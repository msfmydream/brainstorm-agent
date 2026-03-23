export type AgentRole =
  | "listener"
  | "inquirer"
  | "diverger"
  | "synthesizer";

export type BrainstormStage =
  | "explore"
  | "clarify"
  | "diverge"
  | "converge"
  | "finalize";

export type MessageRole = "user" | AgentRole | "system";

export type EvidenceKind =
  | "fact"
  | "question"
  | "hypothesis"
  | "idea"
  | "insight"
  | "decision"
  | "risk"
  | "action_item"
  | "unresolved";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  turnIndex: number;
}

export interface EvidenceItem {
  id: string;
  kind: EvidenceKind;
  content: string;
  source: MessageRole;
  turnIndex: number;
  confidence?: number;
  tags?: string[];
  resolved?: boolean;
}

export interface MindmapNode {
  id: string;
  label: string;
  type: EvidenceKind | "topic" | "cluster";
  parentId?: string;
}

export interface MindmapEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface BrainstormSummary {
  currentFocus?: string;
  keyThemeClusters: string[];
  progressNotes: string[];
}

export interface BrainstormMeta {
  turnIndex: number;
  lastActiveAgents: AgentRole[];
  completionScore: number;
  needsClarification: boolean;
  readyToFinalize: boolean;
}

export interface BrainstormState {
  sessionId: string;
  topic: string;
  objective: string;
  stage: BrainstormStage;
  facts: EvidenceItem[];
  questions: EvidenceItem[];
  hypotheses: EvidenceItem[];
  ideas: EvidenceItem[];
  insights: EvidenceItem[];
  decisions: EvidenceItem[];
  risks: EvidenceItem[];
  actionItems: EvidenceItem[];
  unresolved: EvidenceItem[];
  summary: BrainstormSummary;
  mindmap: {
    nodes: MindmapNode[];
    edges: MindmapEdge[];
  };
  meta: BrainstormMeta;
}

export interface AgentTask {
  goal: string;
  constraints?: string[];
  focus?: string[];
}

export interface AgentInput {
  session: {
    topic: string;
    objective: string;
    stage: BrainstormStage;
    turnIndex: number;
  };
  recentMessages: ChatMessage[];
  stateSnapshot: BrainstormState;
  agentTask: AgentTask;
}

export interface MindmapNodeInput {
  label: string;
  type: EvidenceKind | "cluster";
  parentLabel?: string;
}

export interface MindmapEdgeInput {
  sourceLabel: string;
  targetLabel: string;
  label?: string;
}

export interface AgentOutput {
  agent: AgentRole;
  message: string;
  stateUpdate: {
    facts?: string[];
    questions?: string[];
    hypotheses?: string[];
    ideas?: string[];
    insights?: string[];
    decisions?: string[];
    risks?: string[];
    actionItems?: string[];
    unresolved?: string[];
  };
  mindmapUpdate?: {
    addNodes?: MindmapNodeInput[];
    addEdges?: MindmapEdgeInput[];
  };
  control?: {
    suggestedNextStage?: BrainstormStage;
    suggestedNextAgents?: AgentRole[];
    confidence?: number;
  };
}

export interface ExportedMindmap {
  topic: string;
  children: Array<{
    label: string;
    children: Array<{ label: string }>;
  }>;
}
