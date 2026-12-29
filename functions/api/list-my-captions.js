// functions/api/list-my-captions.js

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

export async function onRequestGet(context) {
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

        const url = new URL(context.request.url);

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

        const videoId = url.searchParams.get("video_id");
        const language = url.searchParams.get("language");
        const myVideos = url.searchParams.get("my_videos");

        // 如果指定 video_id，检查是不是自己的
        if (videoId) {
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
                    message: "只能查看自己视频的字幕"
                }, {
                    status: 403
                });
            }

            // 指定语言
            if (language) {
                const caption = await DB.prepare(`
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
                `).bind(videoId, language).first();

                return Response.json({
                    ok: true,
                    caption: caption || null
                });
            }

            // 全部语言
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
                ORDER BY is_original DESC, updated_at DESC
            `).bind(videoId).all();

            return Response.json({
                ok: true,
                captions: result.results || []
            });
        }

        // 查询自己所有视频字幕
        if (myVideos === "1") {
            const result = await DB.prepare(`
                SELECT
                    c.id,
                    c.video_id,
                    c.language,
                    c.source_language,
                    c.is_original,
                    c.status,
                    c.created_at,
                    c.updated_at,
                    v.title AS video_title
                FROM captions c
                INNER JOIN videos v ON v.id = c.video_id
                WHERE v.user_id = ?
                ORDER BY c.updated_at DESC
            `).bind(user.id).all();

            return Response.json({
                ok: true,
                captions: result.results || []
            });
        }

        return Response.json({
            ok: false,
            message: "请传 video_id，或者 my_videos=1"
        }, {
            status: 400
        });

    } catch (err) {
        console.error("list-my-captions error:", err);

        return Response.json({
            ok: false,
            message: "查询失败",
            error: String(err)
        }, {
            status: 500
        });
    }
}
