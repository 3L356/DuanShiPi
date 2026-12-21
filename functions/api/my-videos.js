export async function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");

    if (!userId) {
        return new Response(JSON.stringify({
            ok: false,
            message: "Missing user"
        }), {
            headers: { "Content-Type": "application/json" }
        });
    }

    try {
        const { results } = await env.DB.prepare(
            "SELECT id, title, description, video_url, cover_url, duration, category, views, likes, comments, created_at FROM videos WHERE user_id = ? AND status = 1 ORDER BY created_at DESC"
        ).bind(userId).all();

        return new Response(JSON.stringify({
            ok: true,
            videos: results || []
        }), {
            headers: { "Content-Type": "application/json" }
        });
    } catch (err) {
        return new Response(JSON.stringify({
            ok: false,
            message: "Server error"
        }), {
            headers: { "Content-Type": "application/json" }
        });
    }
}
