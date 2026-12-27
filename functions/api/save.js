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
     FROM saves
     WHERE video_id = ? AND user_id = ?`
  ).bind(videoId, userId).first();

  return Response.json({
    ok: true,
    saved: Boolean(row)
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
     FROM saves
     WHERE video_id = ? AND user_id = ?`
  ).bind(videoId, userId).first();

  if (existing) {
    await env.DB.prepare(
      `DELETE FROM saves
       WHERE video_id = ? AND user_id = ?`
    ).bind(videoId, userId).run();
  } else {
    await env.DB.prepare(
      `INSERT INTO saves (video_id, user_id, created_at)
       VALUES (?, ?, ?)`
    ).bind(videoId, userId, Date.now()).run();
  }

  return Response.json({
    ok: true,
    saved: !existing
  });
}
