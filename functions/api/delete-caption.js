// functions/api/delete-caption.js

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

        const body = await context.request.json();

        const captionId = body.caption_id;
        const videoId = body.video_id;
        const language = body.language;

        let caption;

        // 优先按字幕 ID 删除
        if (captionId) {
            caption = await DB.prepare(`
                SELECT
                    c.id,
                    c.video_id,
                    c.language,
                    v.user_id AS author_id
                FROM captions c
                INNER JOIN videos v ON v.id = c.video_id
                WHERE c.id = ?
                LIMIT 1
            `).bind(captionId).first();
        } else {
            // 否则按视频 + 语言删除
            if (!videoId || !language) {
                return Response.json({
                    ok: false,
                    message: "缺少 caption_id，或者 video_id 和 language"
                }, {
                    status: 400
                });
            }

            caption = await DB.prepare(`
                SELECT
                    c.id,
                    c.video_id,
                    c.language,
                    v.user_id AS author_id
                FROM captions c
                INNER JOIN videos v ON v.id = c.video_id
                WHERE c.video_id = ?
                  AND c.language = ?
                LIMIT 1
            `).bind(videoId, language).first();
        }

        if (!caption) {
            return Response.json({
                ok: false,
                message: "字幕不存在"
            }, {
                status: 404
            });
        }

        if (caption.author_id !== user.id) {
            return Response.json({
                ok: false,
                message: "只能删除自己视频的字幕"
            }, {
                status: 403
            });
        }

        await DB.prepare(`
            DELETE FROM captions
            WHERE id = ?
        `).bind(caption.id).run();

        return Response.json({
            ok: true,
            message: "字幕删除成功",
            id: caption.id
        });

    } catch (err) {
        console.error("delete-caption error:", err);

        return Response.json({
            ok: false,
            message: "删除失败",
            error: String(err)
        }, {
            status: 500
        });
    }
}
