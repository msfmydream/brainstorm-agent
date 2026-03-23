import {
  AgentOutput,
  BrainstormState,
  EvidenceItem,
  EvidenceKind,
  MessageRole,
} from "@/types/brainstorm";

function normalize(text: string) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function hasDuplicate(items: EvidenceItem[], content: string) {
  const normalized = normalize(content);
  return items.some((item) => normalize(item.content) === normalized);
}

function appendEvidenceItems(params: {
  target: EvidenceItem[];
  values?: string[];
  kind: EvidenceKind;
  source: MessageRole;
  turnIndex: number;
}) {
  const { target, values = [], kind, source, turnIndex } = params;

  for (const value of values) {
    const content = value.trim();
    if (!content || content.length < 4) continue;
    if (hasDuplicate(target, content)) continue;

    target.push({
      id: crypto.randomUUID(),
      kind,
      content,
      source,
      turnIndex,
      resolved: false,
    });
  }
}

function findNodeByLabel(state: BrainstormState, label: string) {
  return state.mindmap.nodes.find(
    (node) => normalize(node.label) === normalize(label),
  );
}

function ensureMindmapNode(
  state: BrainstormState,
  label: string,
  type: EvidenceKind | "cluster",
  parentId?: string,
) {
  const existing = findNodeByLabel(state, label);
  if (existing) return existing;

  const node = {
    id: crypto.randomUUID(),
    label,
    type,
    parentId,
  };

  state.mindmap.nodes.push(node);
  return node;
}

function mergeMindmap(state: BrainstormState, output: AgentOutput) {
  const nodes = output.mindmapUpdate?.addNodes ?? [];
  const edges = output.mindmapUpdate?.addEdges ?? [];

  for (const node of nodes) {
    let parentId: string | undefined;

    if (node.parentLabel) {
      const parentNode = ensureMindmapNode(state, node.parentLabel, "cluster");
      parentId = parentNode.id;
    }

    ensureMindmapNode(state, node.label, node.type, parentId);
  }

  for (const edge of edges) {
    const source = findNodeByLabel(state, edge.sourceLabel);
    const target = findNodeByLabel(state, edge.targetLabel);

    if (!source || !target) continue;

    const exists = state.mindmap.edges.some(
      (item) =>
        item.source === source.id &&
        item.target === target.id &&
        item.label === edge.label,
    );

    if (exists) continue;

    state.mindmap.edges.push({
      id: crypto.randomUUID(),
      source: source.id,
      target: target.id,
      label: edge.label,
    });
  }
}

function buildSummary(state: BrainstormState) {
  const clusters = [
    state.facts.length > 0 ? "关键事实" : null,
    state.questions.length > 0 ? "核心问题" : null,
    state.hypotheses.length > 0 ? "假设" : null,
    state.ideas.length > 0 ? "新想法" : null,
    state.insights.length > 0 ? "洞察" : null,
    state.actionItems.length > 0 ? "行动项" : null,
  ].filter(Boolean) as string[];

  return {
    currentFocus: state.summary.currentFocus ?? state.topic,
    keyThemeClusters: clusters,
    progressNotes: [
      `已收集事实 ${state.facts.length} 条`,
      `已形成问题 ${state.questions.length} 条`,
      `已形成洞察 ${state.insights.length} 条`,
    ],
  };
}

function calculateCompletionScore(state: BrainstormState) {
  let score = 0;
  score += Math.min(state.facts.length * 8, 24);
  score += Math.min(state.questions.length * 6, 18);
  score += Math.min(state.ideas.length * 6, 18);
  score += Math.min(state.insights.length * 10, 30);
  score += state.actionItems.length > 0 ? 10 : 0;
  return Math.min(score, 100);
}

export function mergeAgentOutputs(params: {
  prevState: BrainstormState;
  outputs: AgentOutput[];
  turnIndex: number;
}): BrainstormState {
  const { prevState, outputs, turnIndex } = params;
  const next = structuredClone(prevState);

  for (const output of outputs) {
    appendEvidenceItems({ target: next.facts, values: output.stateUpdate.facts, kind: "fact", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.questions, values: output.stateUpdate.questions, kind: "question", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.hypotheses, values: output.stateUpdate.hypotheses, kind: "hypothesis", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.ideas, values: output.stateUpdate.ideas, kind: "idea", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.insights, values: output.stateUpdate.insights, kind: "insight", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.decisions, values: output.stateUpdate.decisions, kind: "decision", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.risks, values: output.stateUpdate.risks, kind: "risk", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.actionItems, values: output.stateUpdate.actionItems, kind: "action_item", source: output.agent, turnIndex });
    appendEvidenceItems({ target: next.unresolved, values: output.stateUpdate.unresolved, kind: "unresolved", source: output.agent, turnIndex });
    mergeMindmap(next, output);
  }

  next.summary = buildSummary(next);
  next.meta.turnIndex = turnIndex;
  next.meta.lastActiveAgents = outputs.map((item) => item.agent);
  next.meta.completionScore = calculateCompletionScore(next);
  next.meta.needsClarification = next.unresolved.filter((item) => !item.resolved).length > 2;

  return next;
}
