// 获取首页公开视频列表
// 只返回 status = 1 的作品，按发布时间倒序
export async function onRequestGet(context) {
  const { env } = context;

  try {
    const { results } = await env.DB.prepare(
      `SELECT id, user_id, title, description, video_url, cover_url, duration, category, views, likes, comments, created_at
       FROM videos
       WHERE status = 1
       ORDER BY created_at DESC
       LIMIT 50`
    ).run();

    return new Response(JSON.stringify({
      ok: true,
      videos: results || []
    }), {
      headers: {
        "Content-Type": "application/json; charset=utf-8"
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({
      ok: false,
      message: err.message
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json; charset=utf-8"
      }
    });
  }
}
