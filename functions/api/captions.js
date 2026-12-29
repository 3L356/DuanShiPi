// functions/api/captions.js
import { getDB } from "./utils/db.js";

export async function onRequestGet(context) {
    try {
        const DB = getDB(context);
        const url = new URL(context.request.url);

        const videoId = url.searchParams.get("video_id");
        const lang = url.searchParams.get("lang");

        if (!videoId) {
            return Response.json({
                ok: false,
                message: "缺少 video_id"
            }, {
                status: 400
            });
        }

        // 如果传了 lang，优先查这个语言
        if (lang) {
            let caption = await DB.prepare(`
                SELECT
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
                FROM captions
                WHERE video_id = ?
                  AND language = ?
                LIMIT 1
            `).bind(videoId, lang).first();

            // 如果目标语言没有，尝试原始字幕
            if (!caption) {
                caption = await DB.prepare(`
                    SELECT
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
                    FROM captions
                    WHERE video_id = ?
                      AND is_original = 1
                    LIMIT 1
                `).bind(videoId).first();
            }

            if (!caption) {
                return Response.json({
                    ok: true,
                    message: "暂无字幕",
                    caption: null
                });
            }

            return Response.json({
                ok: true,
                caption
            });
        }

        // 没有传 lang：列出全部字幕
        const result = await DB.prepare(`
            SELECT
                id,
                video_id,
                language,
                source_language,
                is_original,
                status,
                created_at,
                updated_at
            FROM captions
            WHERE video_id = ?
            ORDER BY is_original DESC, created_at DESC
        `).bind(videoId).all();

        return Response.json({
            ok: true,
            captions: result.results || []
        });

    } catch (err) {
        console.error("captions GET error:", err);

        return Response.json({
            ok: false,
            message: "服务器错误",
            error: String(err)
        }, {
            status: 500
        });
    }
}
