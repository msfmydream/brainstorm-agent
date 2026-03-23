import { NextRequest, NextResponse } from "next/server";

import { getExport } from "@/server/services/brainstorm-service";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await context.params;
    const type = req.nextUrl.searchParams.get("type");

    if (type !== "markdown" && type !== "mindmap") {
      return NextResponse.json({ error: "Invalid export type" }, { status: 400 });
    }

    const record = await getExport({
      sessionId,
      type,
    });

    return new NextResponse(record.content, {
      headers: {
        "Content-Type":
          type === "markdown"
            ? "text/markdown; charset=utf-8"
            : "application/json; charset=utf-8",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to export" },
      { status: 404 },
    );
  }
}
