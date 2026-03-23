import { z } from "zod";

export const brainstormStageSchema = z.enum([
  "explore",
  "clarify",
  "diverge",
  "converge",
  "finalize",
]);

export const agentRoleSchema = z.enum([
  "listener",
  "inquirer",
  "diverger",
  "synthesizer",
]);

export const evidenceKindSchema = z.enum([
  "fact",
  "question",
  "hypothesis",
  "idea",
  "insight",
  "decision",
  "risk",
  "action_item",
  "unresolved",
]);

export const createSessionSchema = z.object({
  topic: z.string().min(3).max(200),
  objective: z.string().min(3).max(1000),
});

export const postMessageSchema = z.object({
  content: z.string().min(1).max(5000),
});

export const finalizeSessionSchema = z.object({
  mode: z.enum(["soft", "final"]).default("soft"),
});

export const agentOutputSchema = z.object({
  agent: agentRoleSchema,
  message: z.string().min(1).max(3000),
  stateUpdate: z.object({
    facts: z.array(z.string()).optional().default([]),
    questions: z.array(z.string()).optional().default([]),
    hypotheses: z.array(z.string()).optional().default([]),
    ideas: z.array(z.string()).optional().default([]),
    insights: z.array(z.string()).optional().default([]),
    decisions: z.array(z.string()).optional().default([]),
    risks: z.array(z.string()).optional().default([]),
    actionItems: z.array(z.string()).optional().default([]),
    unresolved: z.array(z.string()).optional().default([]),
  }),
  mindmapUpdate: z
    .object({
      addNodes: z
        .array(
          z.object({
            label: z.string().min(1).max(200),
            type: z.union([evidenceKindSchema, z.literal("cluster")]),
            parentLabel: z.string().optional(),
          }),
        )
        .optional()
        .default([]),
      addEdges: z
        .array(
          z.object({
            sourceLabel: z.string().min(1).max(200),
            targetLabel: z.string().min(1).max(200),
            label: z.string().max(100).optional(),
          }),
        )
        .optional()
        .default([]),
    })
    .optional(),
  control: z
    .object({
      suggestedNextStage: brainstormStageSchema.optional(),
      suggestedNextAgents: z.array(agentRoleSchema).max(2).optional(),
      confidence: z.number().min(0).max(1).optional(),
    })
    .optional(),
});
