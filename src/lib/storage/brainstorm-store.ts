import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { BrainstormState, ChatMessage } from "@/types/brainstorm";

export type StoredSessionRecord = {
  id: string;
  topic: string;
  objective: string;
  stage: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type StoredSnapshot = {
  turnIndex: number;
  state: BrainstormState;
  createdAt: string;
};

type StoredExports = {
  markdown?: string;
  mindmap?: string;
};

export type StoredSession = {
  session: StoredSessionRecord;
  messages: ChatMessage[];
  snapshots: StoredSnapshot[];
  exports: StoredExports;
};

const DATA_DIR = path.join(process.cwd(), ".data", "brainstorm");

function sessionFile(sessionId: string) {
  return path.join(DATA_DIR, `${sessionId}.json`);
}

export async function ensureStore() {
  await mkdir(DATA_DIR, { recursive: true });
}

export async function writeSession(data: StoredSession) {
  await ensureStore();
  await writeFile(sessionFile(data.session.id), JSON.stringify(data, null, 2), "utf8");
}

export async function readSession(sessionId: string): Promise<StoredSession | null> {
  try {
    await ensureStore();
    const raw = await readFile(sessionFile(sessionId), "utf8");
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}
