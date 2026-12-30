export async function onRequest(context) {
    const { request, env } = context;

    // 只允许 POST
    if (request.method !== "POST") {
        return new Response(JSON.stringify({
            ok: false,
            message: "Method not allowed"
        }), {
            status: 405,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            }
        });
    }

    // 处理 CORS 预检
    if (request.method === "OPTIONS") {
        return new Response(null, {
            status: 204,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            }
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

        let captionMode = (body.caption_mode || "existing").trim();
        let sourceLanguage = (body.source_language || "en").trim();

        const allowedModes = ["existing", "auto", "upload"];

        if (!allowedModes.includes(captionMode)) {
            captionMode = "existing";
        }

        // 参数校验
        if (!userId) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Missing user"
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                }
            });
        }

        if (!title) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Title is required"
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                }
            });
        }

        if (!videoUrl) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Video URL is required"
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                }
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
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                }
            });
        }

        // 生成视频 ID
        const videoId = crypto.randomUUID();
        const createdAt = new Date().toISOString();

        // 写入 videos 表
        await env.DB.prepare(`
            INSERT INTO videos (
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
                created_at,
                caption_mode,
                source_language
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 0, ?, ?, ?)
        `).bind(
            videoId,
            userId,
            title,
            description,
            videoUrl,
            coverUrl,
            duration,
            category,
            createdAt,
            captionMode,
            sourceLanguage
        ).run();

        // 用户作品数 +1
        try {
            await env.DB.prepare(
                "UPDATE users SET posts = posts + 1 WHERE id = ?"
            ).bind(userId).run();
        } catch (updateErr) {
            // 如果 users.posts 字段不存在，不影响视频发布
            console.log("Update user posts failed:", updateErr);
        }

        // auto 模式：创建待处理字幕记录
        if (captionMode === "auto") {
            const captionId = crypto.randomUUID();
            const now = Date.now();

            await env.DB.prepare(`
                INSERT INTO captions (
                    id,
                    video_id,
                    language,
                    source_language,
                    content,
                    url,
                    is_original,
                    status,
                    created_at,
                    updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
                captionId,
                videoId,
                sourceLanguage,
                sourceLanguage,
                "",
                "",
                1,
                "pending",
                now,
                now
            ).run();
        }

        // existing 模式：
        // 只保存 caption_mode 和 source_language
        // 不创建 captions
        //
        // upload 模式：
        // 等待前端调用 /api/upload-caption
        //
        // auto 模式：
        // 已创建 pending captions

        // 返回发布结果
        return new Response(JSON.stringify({
            ok: true,
            message: "Video published successfully",
            video_id: videoId,
            id: videoId,
            caption_mode: captionMode,
            source_language: sourceLanguage,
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
                createdAt,
                caption_mode: captionMode,
                source_language: sourceLanguage
            }
        }), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            }
        });

    } catch (err) {
        // 把具体错误返回，方便排查
        return new Response(JSON.stringify({
            ok: false,
            message: "Server error",
            error: err.message || String(err),
            stack: err.stack || ""
        }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            }
        });
    }
}
