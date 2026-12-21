// The canvas page says it's leaving: a beacon from `pagehide`, which can't wait for a server action.
// The person drops out of the avatars at everyone's next refresh, instead of a heartbeat later.

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { markGone } from "@/lib/presence";

export async function POST(_request: Request, { params }: RouteContext<"/app-design/[canvasId]/presence">) {
  const viewer = await requireUser();
  const { canvasId } = await params;
  const id = z.uuid().safeParse(canvasId);
  if (!id.success) return new Response(null, { status: 404 });
  await markGone(id.data, viewer.userId);
  return new Response(null, { status: 204 });
}
