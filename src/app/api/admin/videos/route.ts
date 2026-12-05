import { NextResponse } from "next/server";
import { tooMany } from "@/lib/guard";
import { getViewer } from "@/lib/wallet";
import { isAdmin, pendingVideos, review } from "@/lib/ranks";

// Videos waiting for review. Only emails in ADMIN_EMAILS can see or approve them.
export async function GET() {
  const slow = await tooMany("review", 90, 60, false);
  if (slow) return slow;
  if (!isAdmin(await getViewer())) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ videos: await pendingVideos() });
}

export async function POST(req: Request) {
  const slow = await tooMany("review-act", 90);
  if (slow) return slow;
  if (!isAdmin(await getViewer())) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const { id, approve } = (await req.json().catch(() => ({}))) as { id?: string; approve?: boolean };
  const ok = await review(String(id ?? ""), approve === true);
  return ok ? NextResponse.json({ ok }) : NextResponse.json({ error: "Already reviewed." }, { status: 409 });
}
