export async function onRequest(context) {
    const { request, env } = context;

    // 只允许 GET
    if (request.method !== "GET") {
        return new Response(JSON.stringify({
            ok: false,
            message: "Method not allowed"
        }), {
            status: 405,
            headers: { "Content-Type": "application/json" }
        });
    }

    try {
        const url = new URL(request.url);
        const userId = (url.searchParams.get("userId") || "").trim();

        if (!userId) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Missing user"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 查询当前用户发布的视频，最新在前
        const { results } = await env.DB.prepare(
            `SELECT
                id,
                user_id,
                title,
                description,
                video_url,
                cover_url,
                duration,
                category,
                status,
                views,
                likes,
                comments,
                created_at
            FROM videos
            WHERE user_id = ?
            ORDER BY created_at DESC`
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
            message: "Server error",
            error: err.message || String(err)
        }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
