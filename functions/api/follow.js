async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const authorId = url.searchParams.get("author_id");
  const userId = url.searchParams.get("user_id");

  if (!authorId || !userId) {
    return Response.json(
      { ok: false, message: "缺少 author_id 或 user_id" },
      { status: 400 }
    );
  }

  const row = await env.DB.prepare(
    `SELECT id
     FROM follows
     WHERE author_id = ? AND user_id = ?`
  ).bind(authorId, userId).first();

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS total
     FROM follows
     WHERE author_id = ?`
  ).bind(authorId).first();

  return Response.json({
    ok: true,
    followed: Boolean(row),
    count: countRow?.total || 0
  });
}

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);
  const authorId = String(body.author_id || "");
  const userId = String(body.user_id || "");

  if (!authorId || !userId) {
    return Response.json(
      { ok: false, message: "缺少 author_id 或 user_id" },
      { status: 400 }
    );
  }

  if (authorId === userId) {
    return Response.json(
      { ok: false, message: "不能关注自己" },
      { status: 400 }
    );
  }

  const existing = await env.DB.prepare(
    `SELECT id
     FROM follows
     WHERE author_id = ? AND user_id = ?`
  ).bind(authorId, userId).first();

  if (existing) {
    await env.DB.prepare(
      `DELETE FROM follows
       WHERE author_id = ? AND user_id = ?`
    ).bind(authorId, userId).run();
  } else {
    await env.DB.prepare(
      `INSERT INTO follows (author_id, user_id, created_at)
       VALUES (?, ?, ?)`
    ).bind(authorId, userId, Date.now()).run();
  }

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS total
     FROM follows
     WHERE author_id = ?`
  ).bind(authorId).first();

  return Response.json({
    ok: true,
    followed: !existing,
    count: countRow?.total || 0
  });
}
