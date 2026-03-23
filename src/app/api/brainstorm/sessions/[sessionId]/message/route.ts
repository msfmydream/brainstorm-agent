import { NextRequest, NextResponse } from "next/server";

import { postMessageSchema } from "@/lib/validations/brainstorm";
import { appendUserMessage } from "@/server/services/brainstorm-service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await context.params;
    const json = await req.json();
    const input = postMessageSchema.parse(json);

    const result = await appendUserMessage({
      sessionId,
      content: input.content,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to post message",
      },
      { status: 400 },
    );
  }
}
