import { BrainstormShell } from "@/components/brainstorm/brainstorm-shell";

export default async function BrainstormSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <BrainstormShell sessionId={sessionId} />;
}
