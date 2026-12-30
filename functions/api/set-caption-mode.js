// functions/api/set-caption-mode.js
// POST /api/set-caption-mode
// 保存视频字幕模式和源语言

const ALLOWED_MODES = ["none", "auto", "upload"];

const SUPPORTED_LANGUAGES = [
    "zh", "en", "ru", "ja", "ko", "es", "fr", "de",
    "it", "pt", "ar", "hi", "id", "th", "vi", "tr",
    "nl", "pl", "uk", "sv", "fi", "da", "cs"
];

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8"
        }
    });
}

function nowIso() {
    return new Date().toISOString();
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

        if (!videoId) {
            return jsonResponse({
                ok: false,
                message: "缺少 video_id"
            }, 400);
        }

        if (!mode) {
            return jsonResponse({
                ok: false,
                message: "缺少字幕模式"
            }, 400);
        }

        if (mode === "existing") {
            return jsonResponse({
                ok: false,
                message: "existing 模式已停用，请使用 none、auto 或 upload"
            }, 400);
        }

        if (!ALLOWED_MODES.includes(mode)) {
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

        const video = await env.DB.prepare(`
            SELECT id
            FROM videos
            WHERE id = ?
        `).bind(videoId).first();

        if (!video) {
            return jsonResponse({
                ok: false,
                message: "视频不存在"
            }, 404);
        }

        const updatedAt = nowIso();

        const updateResult = await env.DB.prepare(`
            UPDATE videos
            SET caption_mode = ?,
                source_language = ?
            WHERE id = ?
        `).bind(
            mode,
            sourceLanguage,
            videoId
        ).run();

        console.log("update videos result:", updateResult);

        let captionRecord = null;

        // auto：创建或更新待处理字幕记录
        if (mode === "auto") {
            const captionId = crypto.randomUUID();
            const createdAt = nowIso();

            const captionResult = await env.DB.prepare(`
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
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(video_id, language) DO UPDATE SET
                    source_language = excluded.source_language,
                    status = 'pending',
                    updated_at = excluded.updated_at
            `).bind(
                captionId,
                videoId,
                sourceLanguage,
                sourceLanguage,
                "",
                "",
                1,
                "pending",
                createdAt,
                createdAt
            ).run();

            console.log("upsert caption result:", captionResult);

            captionRecord = await env.DB.prepare(`
                SELECT
                    id,
                    video_id,
                    language,
                    source_language,
                    status,
                    created_at,
                    updated_at
                FROM captions
                WHERE video_id = ? AND language = ?
            `).bind(
                videoId,
                sourceLanguage
            ).first();
        }

        // none：不创建 captions
        // upload：等待 upload-caption 写入字幕
        // auto：已经创建或更新 pending captions

        return jsonResponse({
            ok: true,
            message: "字幕设置已保存",
            video_id: videoId,
            caption_mode: mode,
            source_language: sourceLanguage,
            caption: captionRecord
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
