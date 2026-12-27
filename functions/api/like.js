async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const videoId = url.searchParams.get("video_id");
  const userId = url.searchParams.get("user_id");

  if (!videoId || !userId) {
    return Response.json(
      { ok: false, message: "缺少 video_id 或 user_id" },
      { status: 400 }
    );
  }

  const row = await env.DB.prepare(
    `SELECT id
     FROM likes
     WHERE video_id = ? AND user_id = ?`
  ).bind(videoId, userId).first();

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS total
     FROM likes
     WHERE video_id = ?`
  ).bind(videoId).first();

  return Response.json({
    ok: true,
    liked: Boolean(row),
    count: countRow?.total || 0
  });
}

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);
  const videoId = String(body.video_id || "");
  const userId = String(body.user_id || "");

  if (!videoId || !userId) {
    return Response.json(
      { ok: false, message: "缺少 video_id 或 user_id" },
      { status: 400 }
    );
  }

  const existing = await env.DB.prepare(
    `SELECT id
     FROM likes
     WHERE video_id = ? AND user_id = ?`
  ).bind(videoId, userId).first();

  if (existing) {
    await env.DB.prepare(
      `DELETE FROM likes
       WHERE video_id = ? AND user_id = ?`
    ).bind(videoId, userId).run();
  } else {
    await env.DB.prepare(
      `INSERT INTO likes (video_id, user_id, created_at)
       VALUES (?, ?, ?)`
    ).bind(videoId, userId, Date.now()).run();
  }

  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS total
     FROM likes
     WHERE video_id = ?`
  ).bind(videoId).first();

  return Response.json({
    ok: true,
    liked: !existing,
    count: countRow?.total || 0
  });
}
