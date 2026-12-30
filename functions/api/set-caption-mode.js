// functions/api/set-caption-mode.js
// POST /api/set-caption-mode
// 保存视频字幕模式和源语言

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8"
        }
    });
}

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        let body;

        try {
            body = await request.json();
        } catch (err) {
            return jsonResponse({
                ok: false,
                message: "请求内容不是有效的 JSON",
                error: err.message || String(err)
            }, 400);
        }

        const videoId = (body.video_id || "").toString().trim();
        const mode = (body.mode || "").toString().trim();
        const sourceLanguage = (body.source_language || "en").toString().trim();

        const allowedModes = ["existing", "auto", "upload"];

        if (!videoId) {
            return jsonResponse({
                ok: false,
                message: "缺少 video_id"
            }, 400);
        }

        if (!allowedModes.includes(mode)) {
            return jsonResponse({
                ok: false,
                message: "无效的字幕模式"
            }, 400);
        }

        const video = await env.DB.prepare(
            "SELECT id FROM videos WHERE id = ?"
        ).bind(videoId).first();

        if (!video) {
            return jsonResponse({
                ok: false,
                message: "视频不存在"
            }, 404);
        }

        await env.DB.prepare(`
            UPDATE videos
            SET caption_mode = ?,
                source_language = ?
            WHERE id = ?
        `).bind(
            mode,
            sourceLanguage,
            videoId
        ).run();

        // auto：创建待处理字幕记录
        if (mode === "auto") {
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

        // existing：不创建 captions
        // upload：等待上传字幕

        return jsonResponse({
            ok: true,
            message: "字幕设置已保存",
            video_id: videoId,
            caption_mode: mode,
            source_language: sourceLanguage
        }, 200);

    } catch (err) {
        console.error("set-caption-mode error:", err);

        return jsonResponse({
            ok: false,
            message: "服务器内部错误",
            error: err.message || String(err),
            stack: err.stack || ""
        }, 500);
    }
}
