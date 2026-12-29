// functions/api/save-caption.js

function generateId() {
    return crypto.randomUUID();
}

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

export async function onRequestPost(context) {
    try {
        const DB = context.env.DB;

        if (!DB) {
            return Response.json({
                ok: false,
                message: "数据库未绑定"
            }, {
                status: 500
            });
        }

        // 读取 token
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

        // 读取提交数据
        const body = await context.request.json();

        const videoId = body.video_id;
        const language = body.language;
        const content = body.content || "";
        const url = body.url || null;
        const sourceLanguage = body.source_language || null;
        const isOriginal = body.is_original ? 1 : 0;
        const status = body.status || "done";

        // 参数检查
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

        // 检查视频是否存在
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

        // 检查是否是作者
        if (video.user_id !== user.id) {
            return Response.json({
                ok: false,
                message: "只能修改自己视频的字幕"
            }, {
                status: 403
            });
        }

        const now = Date.now();

        // 查询是否已有该语言字幕
        const oldCaption = await DB.prepare(`
            SELECT id
            FROM captions
            WHERE video_id = ?
              AND language = ?
            LIMIT 1
        `).bind(videoId, language).first();

        if (oldCaption) {
            // 更新
            await DB.prepare(`
                UPDATE captions
                SET
                    source_language = ?,
                    content = ?,
                    url = ?,
                    is_original = ?,
                    status = ?,
                    updated_at = ?
                WHERE id = ?
            `).bind(
                sourceLanguage,
                content,
                url,
                isOriginal,
                status,
                now,
                oldCaption.id
            ).run();

            return Response.json({
                ok: true,
                message: "字幕更新成功",
                id: oldCaption.id
            });
        }

        // 新增
        const id = generateId();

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
            id,
            videoId,
            language,
            sourceLanguage,
            content,
            url,
            isOriginal,
            status,
            now,
            now
        ).run();

        return Response.json({
            ok: true,
            message: "字幕保存成功",
            id
        });

    } catch (err) {
        console.error("save-caption error:", err);

        return Response.json({
            ok: false,
            message: "保存失败",
            error: String(err)
        }, {
            status: 500
        });
    }
}
