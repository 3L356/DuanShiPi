// functions/api/publish.js
// POST /api/publish
// 只写入 videos；字幕记录交给 set-caption-mode.js

const ALLOWED_MODES = ["none", "auto", "upload"];

const SUPPORTED_LANGUAGES = [
    "zh", "en", "ru", "ja", "ko", "es", "fr", "de",
    "it", "pt", "ar", "hi", "id", "th", "vi", "tr",
    "nl", "pl", "uk", "sv", "fi", "da", "cs"
];

const CORS_HEADERS = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
};

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: CORS_HEADERS
    });
}

export async function onRequest(context) {
    const { request, env } = context;

    if (request.method === "OPTIONS") {
        return new Response(null, {
            status: 204,
            headers: CORS_HEADERS
        });
    }

    if (request.method !== "POST") {
        return jsonResponse({
            ok: false,
            message: "Method not allowed"
        }, 405);
    }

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

        const userId = (body.userId || "").toString().trim();
        const title = (body.title || "").toString().trim();
        const description = (body.description || "").toString().trim();
        const videoUrl = (body.videoUrl || "").toString().trim();
        const coverUrl = (body.coverUrl || "").toString().trim();
        const duration = Number(body.duration) || 0;
        const category = (body.category || "general").toString().trim();

        let captionMode = (body.caption_mode || "none").toString().trim();
        let sourceLanguage = (body.source_language || "en").toString().trim();

        if (captionMode === "existing") {
            return jsonResponse({
                ok: false,
                message: "existing 模式已停用，请使用 none、auto 或 upload"
            }, 400);
        }

        if (!ALLOWED_MODES.includes(captionMode)) {
            return jsonResponse({
                ok: false,
                message: "无效的字幕模式"
            }, 400);
        }

        if (!SUPPORTED_LANGUAGES.includes(sourceLanguage)) {
            return jsonResponse({
                ok: false,
                message: "不支持的字幕语言"
            }, 400);
        }

        if (!userId) {
            return jsonResponse({
                ok: false,
                message: "缺少 userId"
            }, 400);
        }

        if (!title) {
            return jsonResponse({
                ok: false,
                message: "标题不能为空"
            }, 400);
        }

        if (!videoUrl) {
            return jsonResponse({
                ok: false,
                message: "缺少视频地址"
            }, 400);
        }

        const user = await env.DB.prepare(`
            SELECT id
            FROM users
            WHERE id = ?
        `).bind(userId).first();

        if (!user) {
            return jsonResponse({
                ok: false,
                message: "用户不存在"
            }, 404);
        }

        const videoId = crypto.randomUUID();
        const createdAt = new Date().toISOString();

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
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 0, ?, ?, ?)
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

        // 更新用户作品数量；失败不影响视频发布
        try {
            await env.DB.prepare(`
                UPDATE users
                SET posts = posts + 1
                WHERE id = ?
            `).bind(userId).run();
        } catch (updateErr) {
            console.log("Update user posts failed:", updateErr);
        }

        // 注意：
        // publish.js 不再写入 captions
        // auto：由 set-caption-mode.js 创建或更新
        // upload：由 upload-caption.js 写入
        // none：不创建 captions

        return jsonResponse({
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
        }, 200);

    } catch (err) {
        console.error("publish error:", err);

        return jsonResponse({
            ok: false,
            message: "Server error",
            error: err.message || String(err),
            stack: err.stack || ""
        }, 500);
    }
}
