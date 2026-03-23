import { NextRequest, NextResponse } from "next/server";

import { createSession } from "@/server/services/brainstorm-service";
import { createSessionSchema } from "@/lib/validations/brainstorm";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const input = createSessionSchema.parse(json);
    const result = await createSession(input);

    return NextResponse.json({
      sessionId: result.session.id,
      stage: result.session.stage,
      state: result.state,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid request" },
      { status: 400 },
    );
  }
}
