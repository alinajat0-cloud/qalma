import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
let db: PGlite;
const alice = "10000000-0000-4000-8000-000000000001";
const bob = "10000000-0000-4000-8000-000000000002";
async function asUser<T>(id: string, sql: string) {
  await db.exec(
    `set role authenticated; select set_config('request.jwt.claim.sub','${id}',false);`,
  );
  try {
    return await db.query<T>(sql);
  } finally {
    await db.exec("reset role");
  }
}
beforeAll(async () => {
  db = new PGlite();
  // Minimal Supabase Auth contract, with PostgreSQL executing the real migration.
  await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users(id uuid primary key, raw_user_meta_data jsonb not null default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema public,auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;`);
  await db.exec(
    readFileSync("supabase/migrations/202610050001_foundation.sql", "utf8"),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610080001_content_editorial.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync("supabase/migrations/202610110001_learning_give.sql", "utf8"),
  );
  await db.exec(
    `insert into auth.users(id,raw_user_meta_data) values ('${alice}','{"display_name":"Alice"}'),('${bob}','{"display_name":"Bob","role":"admin"}');`,
  );
});
afterAll(async () => {
  await db?.close();
});
describe("Real PostgreSQL migration and row-level security", () => {
  it("loads development seeds repeatably without scripture text", async () => {
    const seed = readFileSync("supabase/seed.sql", "utf8");
    await db.exec(seed);
    await db.exec(seed);
    expect(
      (
        await db.query<{ count: number }>(
          "select count(*)::int as count from public.topics where is_development_seed",
        )
      ).rows[0].count,
    ).toBe(9);
    expect(
      (
        await db.query(
          "select arabic from public.quran_verses where arabic is not null",
        )
      ).rows,
    ).toEqual([]);
  });
  it("enables RLS on every public table", async () => {
    const rows = await db.query<{ relname: string }>(
      "select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity",
    );
    expect(rows.rows).toEqual([]);
  });
  it("creates private profiles and beta membership without trusting user role metadata", async () => {
    const user = await asUser<{ role: string }>(
      bob,
      "select role from public.user_roles",
    );
    expect(user.rows).toEqual([{ role: "member" }]);
    const membership = await asUser<{ status: string }>(
      alice,
      "select status from public.subscriptions",
    );
    expect(membership.rows).toEqual([{ status: "beta_unlocked" }]);
  });
  it("blocks cross-user profile reads and edits", async () => {
    const visible = await asUser<{ id: string }>(
      alice,
      "select id from public.profiles",
    );
    expect(visible.rows).toEqual([{ id: alice }]);
    const changed = await asUser(
      alice,
      `update public.profiles set display_name='Intruder' where id='${bob}' returning id`,
    );
    expect(changed.rows).toEqual([]);
  });
  it("allows the owner to edit a profile", async () => {
    const result = await asUser<{ display_name: string }>(
      alice,
      `update public.profiles set display_name='Alice Reader' where id='${alice}' returning display_name`,
    );
    expect(result.rows[0].display_name).toBe("Alice Reader");
  });
  it("blocks role and membership self-escalation", async () => {
    expect(
      (
        await asUser(
          bob,
          `update public.user_roles set role='admin' where user_id='${bob}' returning user_id`,
        )
      ).rows,
    ).toEqual([]);
    expect(
      (
        await asUser(
          bob,
          `update public.subscriptions set status='plus' where user_id='${bob}' returning user_id`,
        )
      ).rows,
    ).toEqual([]);
  });
  it("isolates libraries and rejects cross-user collection ownership", async () => {
    await asUser(
      alice,
      `insert into public.collections(id,user_id,name) values('20000000-0000-4000-8000-000000000001','${alice}','Research')`,
    );
    expect(
      (await asUser(bob, "select * from public.collections")).rows,
    ).toEqual([]);
    await expect(
      asUser(
        bob,
        `insert into public.collections(user_id,name) values('${alice}','Intruder')`,
      ),
    ).rejects.toThrow();
  });
  it("does not expose unpublished topics to anonymous readers", async () => {
    await db.exec(
      "insert into public.topics(slug,title,category) values('unpublished','Private draft','History'); set role anon;",
    );
    try {
      expect(
        (await db.query("select * from public.topics where slug='unpublished'"))
          .rows,
      ).toEqual([]);
    } finally {
      await db.exec("reset role");
    }
  });
  it("rejects scripture content lacking provider verification", async () => {
    await db.exec(
      "insert into public.sources(id,category,title,reference) values('30000000-0000-4000-8000-000000000001','QURAN','Reference','54:49')",
    );
    await expect(
      db.exec(
        "insert into public.quran_verses(source_id,surah,ayah,arabic) values('30000000-0000-4000-8000-000000000001',54,49,'unverified')",
      ),
    ).rejects.toThrow();
  });
  it("blocks direct community publishing before moderation services exist", async () => {
    await expect(
      asUser(
        alice,
        `insert into public.posts(author_id,type,title,body,status) values('${alice}','discussion','A question','A thoughtful question for discussion','approved')`,
      ),
    ).rejects.toThrow();
  });
});

describe("Editorial database publication boundary", () => {
  it("requires a privileged human review and hides all drafts from readers", async () => {
    await db.exec(
      `insert into public.content_sources(id,source_type,author,institution,title,url,perspective_label,authority_level,provenance,state) values ('test-source','ACADEMIC_SCHOLARSHIP','Author','Publisher','Title','https://example.org/source','Academic history',3,'{}','pending_review');`,
    );
    expect(
      (await asUser(alice, "select * from public.content_sources")).rows,
    ).toEqual([]);
    await expect(
      asUser(
        alice,
        "insert into public.content_sources(id,source_type,author,institution,title,url,perspective_label,authority_level,provenance) values ('bad','PRIMARY','x','x','x','https://example.org/bad','x',1,'{}')",
      ),
    ).rejects.toThrow();
    // Human editor role is assigned by a trusted migration role, never signup metadata.
    await db.exec(
      `update public.user_roles set role='moderator' where user_id='${alice}'`,
    );
    await expect(
      asUser(
        alice,
        "update public.content_sources set state='published' where id='test-source'",
      ),
    ).rejects.toThrow(/transition/);
    await asUser(
      alice,
      "update public.content_sources set state='approved' where id='test-source'",
    );
    await asUser(
      alice,
      "update public.content_sources set state='published' where id='test-source'",
    );
    expect(
      (await asUser(bob, "select id from public.content_sources")).rows,
    ).toEqual([{ id: "test-source" }]);
    await expect(
      asUser(
        alice,
        "update public.content_sources set title='Changed without review' where id='test-source'",
      ),
    ).rejects.toThrow(/renewed review/);
  });
  it("requires existing published citations and protects the revision log", async () => {
    await asUser(
      alice,
      `insert into public.content_editorials(id,topic_slug,title,content_type,overview,sections,discussion_prompt,state) values ('test-brief','qadr','Title','Qalma Brief','Overview','[]','Question','pending_review')`,
    );
    await expect(
      asUser(
        alice,
        "insert into public.content_citations values ('test-brief','missing')",
      ),
    ).rejects.toThrow();
    await asUser(
      alice,
      "insert into public.content_citations values ('test-brief','test-source')",
    );
    await asUser(
      alice,
      "update public.content_editorials set state='approved' where id='test-brief'",
    );
    await asUser(
      alice,
      "update public.content_editorials set state='published' where id='test-brief'",
    );
    expect(
      (await asUser(bob, "select id from public.content_editorials")).rows,
    ).toEqual([{ id: "test-brief" }]);
    await expect(
      asUser(
        alice,
        "delete from public.content_citations where editorial_id='test-brief'",
      ),
    ).rejects.toThrow(/draft/);
    await expect(
      asUser(alice, "delete from public.content_review_events"),
    ).rejects.toThrow();
    // Withdrawing a source also hides dependent articles from readers.
    await asUser(
      alice,
      "update public.content_sources set state='draft' where id='test-source'",
    );
    expect(
      (await asUser(bob, "select id from public.content_editorials")).rows,
    ).toEqual([]);
    expect(
      (await asUser(bob, "select * from public.content_review_events")).rows,
    ).toEqual([]);
  });
});

describe("Fundraiser approval, audit and publication boundaries", () => {
  const adminId = "10000000-0000-4000-8000-000000000003";
  it("rejects member writes and enforces draft → review → approval → publish", async () => {
    await db.exec(
      `insert into auth.users(id) values ('${adminId}'); update user_roles set role='admin' where user_id='${adminId}';`,
    );
    const record = {
      id: "appeal-test",
      state: "draft",
      title: "Test appeal",
      sourceUrl:
        "https://www.unicef.org.uk/donate/children-in-gaza-crisis-appeal/",
      verification: "official_source_checked",
      lastVerified: new Date().toISOString().slice(0, 10),
      reviewNote: "Source and destination checked for this test.",
      dataMode: "unknown",
      revision: 1,
    };
    const insert = `insert into giving_records(id,data,state) values ('appeal-test','${JSON.stringify(record)}','draft')`;
    await expect(asUser(bob, insert)).rejects.toThrow();
    await asUser(adminId, insert);
    expect((await asUser(bob, "select id from giving_records")).rows).toEqual(
      [],
    );
    const move = (state: string) =>
      asUser(
        adminId,
        `update giving_records set state='${state}',data=jsonb_set(data,'{state}','"${state}"') where id='appeal-test'`,
      );
    await expect(move("published")).rejects.toThrow(
      /Invalid review transition/,
    );
    await move("pending_review");
    await move("approved");
    await move("published");
    expect((await asUser(bob, "select id from giving_records")).rows).toEqual([
      { id: "appeal-test" },
    ]);
    await db.exec("set role anon");
    try {
      expect((await db.query("select id from giving_records")).rows).toEqual([
        { id: "appeal-test" },
      ]);
    } finally {
      await db.exec("reset role");
    }
    await expect(
      asUser(
        adminId,
        `update giving_records set data=jsonb_set(data,'{title}','"Changed claim"') where id='appeal-test'`,
      ),
    ).rejects.toThrow(/Changed facts must return to review/);
    await expect(
      asUser(adminId, "delete from giving_review_events"),
    ).rejects.toThrow();
    expect(
      (
        await asUser<{ next_state: string }>(
          adminId,
          "select next_state from giving_review_events order by id",
        )
      ).rows.map((r) => r.next_state),
    ).toEqual(["draft", "pending_review", "approved", "published"]);
    expect(
      (await asUser(bob, "select * from giving_review_events")).rows,
    ).toEqual([]);
    await move("draft");
    await asUser(
      adminId,
      `update giving_records set data=jsonb_set(data,'{lastVerified}','"2020-01-01"') where id='appeal-test'`,
    );
    await move("pending_review");
    await expect(move("approved")).rejects.toThrow(/Fresh verification/);
  });
});

describe("Agent queue and public request quotas", () => {
  beforeAll(async () => {
    await db.exec(
      readFileSync(
        "supabase/migrations/202610140001_agent_integration.sql",
        "utf8",
      ),
    );
  });
  it("requires editor identity, preserves review and prevents silent publication", async () => {
    const insert =
      "insert into agent_review_queue(id,kind,data,discovery_reason,state) values ('candidate','source','{\"title\":\"A source\"}','History research','needs_review')";
    await expect(asUser(bob, insert)).rejects.toThrow();
    await asUser(alice, insert);
    expect(
      (await asUser(bob, "select * from agent_review_queue")).rows,
    ).toEqual([]);
    await expect(
      asUser(
        alice,
        "update agent_review_queue set state='published' where id='candidate'",
      ),
    ).rejects.toThrow(/transition/);
    await expect(
      asUser(
        alice,
        "update agent_review_queue set state='approved' where id='candidate'",
      ),
    ).rejects.toThrow(/verification/);
    await asUser(
      alice,
      "update agent_review_queue set state='approved',review_note='Attribution and rights checked against original.' where id='candidate'",
    );
    await expect(
      asUser(
        alice,
        "update agent_review_queue set data='{}' where id='candidate'",
      ),
    ).rejects.toThrow(/renewed review/);
    await asUser(
      alice,
      "update agent_review_queue set data='{\"title\":\"Updated source\"}',state='needs_review' where id='candidate'",
    );
    expect(
      (
        await asUser<{ reviewed_by: string | null; revision: number }>(
          alice,
          "select reviewed_by,revision from agent_review_queue",
        )
      ).rows,
    ).toEqual([{ reviewed_by: null, revision: 3 }]);
    await expect(
      asUser(alice, "delete from agent_review_events"),
    ).rejects.toThrow();
    expect(
      (await asUser(bob, "select * from agent_review_events")).rows,
    ).toEqual([]);
  });
  it("reserves atomically, limits bursts and rejects anonymous paid calls", async () => {
    const sql = "select reserve_agent_request('ask') as allowed";
    for (let i = 0; i < 4; i++)
      expect(
        (await asUser<{ allowed: boolean }>(bob, sql)).rows[0].allowed,
      ).toBe(true);
    expect((await asUser<{ allowed: boolean }>(bob, sql)).rows[0].allowed).toBe(
      false,
    );
    await db.exec(
      `update agent_request_limits set window_start=now()-interval '2 minutes',requests=30 where user_id='${bob}'`,
    );
    expect((await asUser<{ allowed: boolean }>(bob, sql)).rows[0].allowed).toBe(
      false,
    );
    await expect(
      asUser(bob, "update agent_request_limits set requests=0"),
    ).rejects.toThrow();
    await db.exec("set role anon");
    try {
      await expect(db.query(sql)).rejects.toThrow();
    } finally {
      await db.exec("reset role");
    }
  });
});
