import { NextRequest, NextResponse } from "next/server";

import { getSessionDetail } from "@/server/services/brainstorm-service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await context.params;
    const result = await getSessionDetail(sessionId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to fetch session",
      },
      { status: 404 },
    );
  }
}
