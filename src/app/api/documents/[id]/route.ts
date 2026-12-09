import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Opens a private document via a short-lived signed URL. Both the metadata lookup and the
 * signed-URL request run as the signed-in user, so table RLS and storage RLS both apply.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/documents/[id]">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) return NextResponse.redirect(new URL(`/login?next=/dashboard/documents`, req.url));

  const { data: doc } = await supabase.from("project_documents").select("bucket, storage_path, file_name").eq("id", id).maybeSingle();
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data: signed, error } = await supabase.storage.from(doc.bucket).createSignedUrl(doc.storage_path, 60, { download: false });
  if (error || !signed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.redirect(signed.signedUrl);
}
