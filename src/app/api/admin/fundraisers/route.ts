import { createClient } from "@/lib/supabase/server";
import {
  fundraiserSchema,
  canPublish,
  fundraiserFreshness,
} from "@/lib/giving/model";
async function admin() {
  const client = await createClient();
  if (!client) return null;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return null;
  const { data } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();
  return data?.role === "admin" ? client : null;
}
export async function GET() {
  const client = await admin();
  if (!client)
    return Response.json(
      {
        error:
          "An authenticated admin account and configured database are required.",
      },
      { status: 403 },
    );
  const { data, error } = await client
    .from("giving_records")
    .select("data")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error)
    return Response.json(
      {
        error:
          "Fundraiser storage is unavailable. Apply the reviewed migration before enabling this workflow.",
      },
      { status: 503 },
    );
  return Response.json({ records: data.map((r) => r.data) });
}
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return Response.json({ error: "Invalid origin." }, { status: 403 });
  const client = await admin();
  if (!client)
    return Response.json(
      { error: "Admin access required. Preview drafts stay local." },
      { status: 403 },
    );
  if (Number(request.headers.get("content-length") ?? 0) > 20000)
    return Response.json({ error: "Record too large." }, { status: 413 });
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 20000)
      return Response.json({ error: "Record too large." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid record." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return Response.json({ error: "Invalid record." }, { status: 400 });
  const parsed = fundraiserSchema.safeParse(body.record);
  if (!parsed.success)
    return Response.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  const record = parsed.data;
  const { data: existing, error: loadError } = await client
    .from("giving_records")
    .select("data,revision")
    .eq("id", record.id)
    .maybeSingle();
  if (loadError)
    return Response.json(
      { error: "Fundraiser storage unavailable." },
      { status: 503 },
    );
  const action = body.action;
  const previous = existing ? fundraiserSchema.safeParse(existing.data) : null;
  if (existing && (!previous?.success || existing.revision !== record.revision))
    return Response.json(
      { error: "Record changed. Reload before editing." },
      { status: 409 },
    );
  let next = record;
  if (action === "save") next = { ...record, state: "draft" };
  else if (
    action === "submit" &&
    previous?.success &&
    previous.data.state === "draft"
  )
    next = { ...record, state: "pending_review" };
  else if (
    action === "approve" &&
    previous?.success &&
    previous.data.state === "pending_review" &&
    fundraiserFreshness(record) === "official_source_checked" &&
    record.reviewNote.trim().length >= 20
  )
    next = { ...record, state: "approved" };
  else if (
    action === "publish" &&
    previous?.success &&
    canPublish(previous.data)
  )
    next = { ...previous.data, state: "published" };
  else if (
    action === "withdraw" &&
    previous?.success &&
    previous.data.state === "published"
  )
    next = { ...previous.data, state: "withdrawn" };
  else
    return Response.json(
      {
        error:
          "Save a draft, submit it, verify the source and approve before publishing.",
      },
      { status: 400 },
    );
  const payload = { id: next.id, data: next, state: next.state };
  const result = existing
    ? await client
        .from("giving_records")
        .update(payload)
        .eq("id", next.id)
        .eq("revision", record.revision)
        .select("data")
        .single()
    : await client
        .from("giving_records")
        .insert(payload)
        .select("data")
        .single();
  if (result.error)
    return Response.json(
      {
        error:
          "Review transition rejected. Check verification, required fields and database setup.",
      },
      { status: 400 },
    );
  return Response.json({ record: result.data.data });
}
