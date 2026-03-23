import { NextRequest, NextResponse } from "next/server";

import { finalizeSessionSchema } from "@/lib/validations/brainstorm";
import { finalizeSession } from "@/server/services/brainstorm-service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await context.params;
    const json = await req.json();
    const input = finalizeSessionSchema.parse(json);

    const result = await finalizeSession({
      sessionId,
      mode: input.mode,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to finalize session",
      },
      { status: 400 },
    );
  }
}
