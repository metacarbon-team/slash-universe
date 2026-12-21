// The canvas page says a tab is leaving: a beacon from `pagehide` or from leaving the canvas inside
// the app, which can't wait for a server action. The tab drops out at everyone's next refresh,
// instead of a heartbeat later; the person's other tabs stay.

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { markGone } from "@/lib/presence";

const tabId = z.string().regex(/^[A-Za-z0-9_-]{8,40}$/);

export async function POST(request: Request, { params }: RouteContext<"/app-design/[canvasId]/presence">) {
  const viewer = await requireUser();
  const { canvasId } = await params;
  const id = z.uuid().safeParse(canvasId);
  const tab = tabId.safeParse(new URL(request.url).searchParams.get("tab"));
  if (!id.success || !tab.success) return new Response(null, { status: 404 });
  await markGone(id.data, viewer.userId, tab.data);
  return new Response(null, { status: 204 });
}
