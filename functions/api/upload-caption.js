// functions/api/upload-caption.js

async function getUserByToken(DB, token) {
    if (!token) return null;

    const session = await DB.prepare(`
        SELECT user_id
        FROM sessions
        WHERE token = ?
          AND expires_at > ?
        LIMIT 1
    `).bind(token, Date.now()).first();

    if (!session) return null;

    return await DB.prepare(`
        SELECT id
        FROM users
        WHERE id = ?
        LIMIT 1
    `).bind(session.user_id).first();
}

function generateId() {
    return crypto.randomUUID();
}

function normalizeLanguage(lang) {
    if (!lang) return null;
    return String(lang).trim();
}

function getExtension(filename) {
    const parts = String(filename || "").split(".");
    if (parts.length < 2) return "";
    return parts.pop().toLowerCase();
}

export async function onRequestPost(context) {
    try {
        const DB = context.env.DB;
        const R2 = context.env.CAPTION_BUCKET;

        if (!DB) {
            return Response.json({
                ok: false,
                message: "数据库未绑定"
            }, {
                status: 500
            });
        }

        if (!R2) {
            return Response.json({
                ok: false,
                message: "字幕存储未绑定 CAPTION_BUCKET"
            }, {
                status: 500
            });
        }

        const authHeader = context.request.headers.get("Authorization") || "";
        const token = authHeader.replace("Bearer ", "").trim();

        const user = await getUserByToken(DB, token);

        if (!user) {
            return Response.json({
                ok: false,
                message: "请先登录"
            }, {
                status: 401
            });
        }

        const formData = await context.request.formData();

        const videoId = formData.get("video_id");
        const language = normalizeLanguage(formData.get("language"));
        const sourceLanguage = normalizeLanguage(formData.get("source_language"));
        const isOriginal = formData.get("is_original") === "1" ? 1 : 0;
        const file = formData.get("caption_file");

        if (!videoId) {
            return Response.json({
                ok: false,
                message: "缺少 video_id"
            }, {
                status: 400
            });
        }

        if (!language) {
            return Response.json({
                ok: false,
                message: "缺少 language"
            }, {
                status: 400
            });
        }

        if (!file || typeof file === "string") {
            return Response.json({
                ok: false,
                message: "请选择字幕文件"
            }, {
                status: 400
            });
        }

        const ext = getExtension(file.name);

        if (ext !== "srt" && ext !== "vtt") {
            return Response.json({
                ok: false,
                message: "只支持 SRT 或 VTT 字幕文件"
            }, {
                status: 400
            });
        }

        if (file.size > 2 * 1024 * 1024) {
            return Response.json({
                ok: false,
                message: "字幕文件不能超过 2 MB"
            }, {
                status: 400
            });
        }

        const video = await DB.prepare(`
            SELECT id, user_id
            FROM videos
            WHERE id = ?
            LIMIT 1
        `).bind(videoId).first();

        if (!video) {
            return Response.json({
                ok: false,
                message: "视频不存在"
            }, {
                status: 404
            });
        }

        if (video.user_id !== user.id) {
            return Response.json({
                ok: false,
                message: "只能给自己的视频上传字幕"
            }, {
                status: 403
            });
        }

        const content = await file.text();

        if (!content || !content.trim()) {
            return Response.json({
                ok: false,
                message: "字幕文件内容为空"
            }, {
                status: 400
            });
        }

        const captionId = generateId();
        const r2Key = `captions/${videoId}/${captionId}.${ext}`;

        await R2.put(r2Key, content, {
            httpMetadata: {
                contentType: ext === "vtt" ? "text/vtt" : "application/x-subrip"
            }
        });

        const url = r2Key;
        const now = Date.now();

        const oldCaption = await DB.prepare(`
            SELECT id
            FROM captions
            WHERE video_id = ?
              AND language = ?
            LIMIT 1
        `).bind(videoId, language).first();

        if (oldCaption) {
            await DB.prepare(`
                UPDATE captions
                SET
                    source_language = ?,
                    content = ?,
                    url = ?,
                    is_original = ?,
                    status = 'done',
                    updated_at = ?
                WHERE id = ?
            `).bind(
                sourceLanguage,
                content,
                url,
                isOriginal,
                now,
                oldCaption.id
            ).run();

            return Response.json({
                ok: true,
                message: "字幕更新成功",
                id: oldCaption.id,
                url
            });
        }

        await DB.prepare(`
            INSERT INTO captions
                (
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
        `).bind(
            captionId,
            videoId,
            language,
            sourceLanguage,
            content,
            url,
            isOriginal,
            "done",
            now,
            now
        ).run();

        return Response.json({
            ok: true,
            message: "字幕上传成功",
            id: captionId,
            url
        });

    } catch (err) {
        console.error("upload-caption error:", err);

        return Response.json({
            ok: false,
            message: "字幕上传失败",
            error: String(err)
        }, {
            status: 500
        });
    }
}
