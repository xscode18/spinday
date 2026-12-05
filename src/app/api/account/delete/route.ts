import { NextResponse } from "next/server";
import { tooMany } from "@/lib/guard";
import { DEMO } from "@/lib/config";
import { deleteAccount } from "@/lib/account";
import { supabaseServer } from "@/lib/supabase/server";
import { demoSignOut, getViewer } from "@/lib/wallet";

// "Delete my account" in the account menu. The browser must send { confirm: "DELETE" }.
export async function POST(req: Request) {
  const slow = await tooMany("delete", 5);
  if (slow) return slow;
  const v = await getViewer();
  if (!v || v.guest) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { confirm } = (await req.json().catch(() => ({}))) as { confirm?: string };
  if (confirm !== "DELETE") return NextResponse.json({ error: "Not confirmed." }, { status: 400 });

  const r = await deleteAccount(v.owner);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 500 });
  if (DEMO) await demoSignOut();
  else await (await supabaseServer()).auth.signOut().catch(() => {});
  return NextResponse.json({ ok: true });
}
