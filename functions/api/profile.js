// functions/api/profile.js
import { getDB } from "./utils/db.js";
import { getTokenFromRequest, getUserByToken } from "./utils/auth.js";

export async function onRequestGet(context) {
    try {
        const DB = getDB(context);
        const token = getTokenFromRequest(context.request);

        const user = await getUserByToken(DB, token);

        if (!user) {
            return Response.json({
                ok: false,
                message: "未登录"
            }, {
                status: 401
            });
        }

        // 统计数据
        const postResult = await DB.prepare(`
            SELECT COUNT(*) AS total
            FROM videos
            WHERE user_id = ?
        `).bind(user.id).first();

        const followingResult = await DB.prepare(`
            SELECT COUNT(*) AS total
            FROM follows
            WHERE follower_id = ?
        `).bind(user.id).first();

        const followerResult = await DB.prepare(`
            SELECT COUNT(*) AS total
            FROM follows
            WHERE following_id = ?
        `).bind(user.id).first();

        const likeResult = await DB.prepare(`
            SELECT COUNT(*) AS total
            FROM likes l
            INNER JOIN videos v ON v.id = l.video_id
            WHERE v.user_id = ?
        `).bind(user.id).first();

        return Response.json({
            ok: true,
            user: {
                id: user.id,
                username: user.username,
                phone: user.phone,
                bio: user.bio,
                avatar: user.avatar
            },
            stats: {
                posts: postResult?.total || 0,
                following: followingResult?.total || 0,
                followers: followerResult?.total || 0,
                likes: likeResult?.total || 0
            }
        });

    } catch (err) {
        console.error("profile error:", err);

        return Response.json({
            ok: false,
            message: "服务器错误",
            error: String(err)
        }, {
            status: 500
        });
    }
}
