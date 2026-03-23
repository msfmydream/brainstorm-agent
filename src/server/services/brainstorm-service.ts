import { runAgent } from "@/lib/agents/runner";
import { createInitialState } from "@/lib/brainstorm/create-initial-state";
import { generateMarkdown } from "@/lib/brainstorm/export-markdown";
import { generateMindmapExport } from "@/lib/brainstorm/export-mindmap";
import {
  buildAgentInput,
  decideNextAgents,
  decideNextStage,
} from "@/lib/brainstorm/orchestrator";
import { mergeAgentOutputs } from "@/lib/brainstorm/merge-state";
import {
  ensureStore,
  readSession,
  StoredSession,
  StoredSessionRecord,
  writeSession,
} from "@/lib/storage/brainstorm-store";
import { BrainstormState, ChatMessage } from "@/types/brainstorm";

function createSessionRecord(input: {
  id: string;
  topic: string;
  objective: string;
}): StoredSessionRecord {
  const now = new Date().toISOString();

  return {
    id: input.id,
    topic: input.topic,
    objective: input.objective,
    stage: "explore",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };
}

function createStoredSession(input: {
  id: string;
  topic: string;
  objective: string;
}): StoredSession {
  const state = createInitialState({
    sessionId: input.id,
    topic: input.topic,
    objective: input.objective,
  });
  const createdAt = new Date().toISOString();

  return {
    session: createSessionRecord(input),
    messages: [],
    snapshots: [
      {
        turnIndex: 0,
        state,
        createdAt,
      },
    ],
    exports: {},
  };
}

function requireSession(data: StoredSession | null): StoredSession {
  if (!data) {
    throw new Error("Session not found");
  }

  return data;
}

function latestState(data: StoredSession): BrainstormState {
  const snapshot = data.snapshots[data.snapshots.length - 1];
  if (!snapshot) {
    throw new Error("State snapshot not found");
  }

  return snapshot.state;
}

function appendMessage(
  data: StoredSession,
  message: Omit<ChatMessage, "id" | "createdAt"> & Partial<Pick<ChatMessage, "id" | "createdAt">>,
) {
  const createdAt = message.createdAt ?? new Date().toISOString();
  const id = message.id ?? crypto.randomUUID();
  const fullMessage: ChatMessage = {
    id,
    role: message.role,
    content: message.content,
    createdAt,
    turnIndex: message.turnIndex,
  };

  data.messages.push(fullMessage);
  data.session.updatedAt = createdAt;
  return fullMessage;
}

function appendSnapshot(data: StoredSession, state: BrainstormState, turnIndex: number) {
  data.snapshots.push({
    turnIndex,
    state,
    createdAt: new Date().toISOString(),
  });
  data.session.updatedAt = new Date().toISOString();
}

export async function createSession(input: {
  topic: string;
  objective: string;
}) {
  await ensureStore();
  const id = crypto.randomUUID();
  const stored = createStoredSession({
    id,
    topic: input.topic,
    objective: input.objective,
  });

  await writeSession(stored);

  return {
    session: stored.session,
    state: latestState(stored),
  };
}

export async function getSessionDetail(sessionId: string) {
  const stored = requireSession(await readSession(sessionId));

  return {
    session: stored.session,
    messages: stored.messages,
    state: latestState(stored),
  };
}

export async function appendUserMessage(input: {
  sessionId: string;
  content: string;
}) {
  const stored = requireSession(await readSession(input.sessionId));
  const prevState = latestState(stored);
  const turnIndex = prevState.meta.turnIndex + 1;

  const userMessage = appendMessage(stored, {
    role: "user",
    content: input.content,
    turnIndex,
  });

  const recentMessages = stored.messages.slice(-20);
  const nextAgents = decideNextAgents(prevState, recentMessages);
  const outputs = [];

  for (const agent of nextAgents) {
    outputs.push(
      await runAgent({
        agent,
        input: buildAgentInput({
          agent,
          state: prevState,
          recentMessages,
        }),
      }),
    );
  }

  const nextState = mergeAgentOutputs({
    prevState,
    outputs,
    turnIndex,
  });

  nextState.stage = decideNextStage(nextState);
  nextState.meta.readyToFinalize = nextState.stage === "finalize";

  for (const output of outputs) {
    appendMessage(stored, {
      role: output.agent,
      content: output.message,
      turnIndex,
    });
  }

  stored.session.stage = nextState.stage;
  appendSnapshot(stored, nextState, turnIndex);
  await writeSession(stored);

  return {
    userMessage,
    agentOutputs: outputs,
    state: nextState,
    stage: nextState.stage,
  };
}

export async function finalizeSession(input: {
  sessionId: string;
  mode: "soft" | "final";
}) {
  const stored = requireSession(await readSession(input.sessionId));
  const prevState = latestState(stored);
  const turnIndex = prevState.meta.turnIndex + 1;
  const recentMessages = stored.messages.slice(-20);

  const stateForRun: BrainstormState = {
    ...prevState,
    stage: input.mode === "final" ? "finalize" : "converge",
  };

  const output = await runAgent({
    agent: "synthesizer",
    input: buildAgentInput({
      agent: "synthesizer",
      state: stateForRun,
      recentMessages,
    }),
  });

  const nextState = mergeAgentOutputs({
    prevState: stateForRun,
    outputs: [output],
    turnIndex,
  });

  if (input.mode === "final") {
    nextState.stage = "finalize";
    nextState.meta.readyToFinalize = true;
    stored.session.status = "finalized";
  }

  const markdown = generateMarkdown(nextState);
  const mindmap = generateMindmapExport(nextState);

  appendMessage(stored, {
    role: output.agent,
    content: output.message,
    turnIndex,
  });
  appendSnapshot(stored, nextState, turnIndex);
  stored.session.stage = nextState.stage;
  stored.exports.markdown = markdown;
  stored.exports.mindmap = JSON.stringify(mindmap, null, 2);

  await writeSession(stored);

  return {
    state: nextState,
    output,
    exports: {
      markdown,
      mindmap,
    },
  };
}

export async function getExport(input: {
  sessionId: string;
  type: "markdown" | "mindmap";
}) {
  const stored = requireSession(await readSession(input.sessionId));
  const content = stored.exports[input.type];

  if (!content) {
    throw new Error("Export not found");
  }

  return {
    content,
  };
}
