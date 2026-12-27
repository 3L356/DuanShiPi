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

  if (!videoId) {
    return Response.json(
      { ok: false, message: "缺少 video_id" },
      { status: 400 }
    );
  }

  const { results } = await env.DB.prepare(
    `SELECT id, video_id, user_id, user_name, content, created_at
     FROM comments
     WHERE video_id = ?
     ORDER BY created_at ASC`
  ).bind(videoId).all();

  return Response.json({
    ok: true,
    comments: results || []
  });
}

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);

  const videoId = String(body.video_id || "");
  const userId = String(body.user_id || "");
  const userName = String(body.user_name || "我");
  const content = String(body.content || "").trim();

  if (!videoId || !userId || !content) {
    return Response.json(
      { ok: false, message: "video_id、user_id 和 content 不能为空" },
      { status: 400 }
    );
  }

  if (content.length > 1000) {
    return Response.json(
      { ok: false, message: "评论不能超过 1000 字" },
      { status: 400 }
    );
  }

  const result = await env.DB.prepare(
    `INSERT INTO comments
      (video_id, user_id, user_name, content, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(videoId, userId, userName, content, Date.now()).run();

  const comment = await env.DB.prepare(
    `SELECT id, video_id, user_id, user_name, content, created_at
     FROM comments
     WHERE id = ?`
  ).bind(result.meta.last_row_id).first();

  return Response.json({
    ok: true,
    comment
  });
}
