export async function onRequest(context) {
    const { request, env } = context;

    // 只允许 POST
    if (request.method !== "POST") {
        return new Response(JSON.stringify({
            ok: false,
            message: "Method not allowed"
        }), {
            status: 405,
            headers: { "Content-Type": "application/json" }
        });
    }

    try {
        const body = await request.json();

        const userId = (body.userId || "").trim();
        const title = (body.title || "").trim();
        const description = (body.description || "").trim();
        const videoUrl = (body.videoUrl || "").trim();
        const coverUrl = (body.coverUrl || "").trim();
        const duration = Number(body.duration) || 0;
        const category = (body.category || "game").trim();

        // 参数校验
        if (!userId) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Missing user"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        if (!title) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Title is required"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        if (!videoUrl) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Video URL is required"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 检查用户是否存在
        const user = await env.DB.prepare(
            "SELECT id FROM users WHERE id = ?"
        ).bind(userId).first();

        if (!user) {
            return new Response(JSON.stringify({
                ok: false,
                message: "User not found"
            }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 生成视频 ID
        const videoId = crypto.randomUUID();
        const createdAt = new Date().toISOString();

        // 写入 videos 表
        await env.DB.prepare(
            `INSERT INTO videos (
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
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 0, ?)`
        ).bind(
            videoId,
            userId,
            title,
            description,
            videoUrl,
            coverUrl,
            duration,
            category,
            createdAt
        ).run();

        // 用户作品数 +1
        await env.DB.prepare(
            "UPDATE users SET posts = posts + 1 WHERE id = ?"
        ).bind(userId).run();

        // 返回发布结果
        return new Response(JSON.stringify({
            ok: true,
            message: "Video published successfully",
            video: {
                id: videoId,
                userId,
                title,
                description,
                videoUrl,
                coverUrl,
                duration,
                category,
                status: 1,
                views: 0,
                likes: 0,
                comments: 0,
                createdAt
            }
        }), {
            headers: { "Content-Type": "application/json" }
        });

    } catch (err) {
        // 把具体错误返回，方便排查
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
