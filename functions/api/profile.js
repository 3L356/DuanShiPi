// functions/api/profile.js
import { getDB } from "./utils/db.js";
import { getTokenFromRequest, getUserByToken } from "./utils/auth.js";

export async function onRequestGet(context) {
    try {
        const DB = getDB(context);

        if (!DB) {
            return Response.json({
                ok: false,
                message: "数据库未绑定"
            }, {
                status: 500
            });
        }

        const token = getTokenFromRequest(context.request);

        console.log(
            "profile token:",
            token ? token.slice(0, 10) + "..." : null
        );

        if (!token) {
            return Response.json({
                ok: false,
                message: "未登录"
            }, {
                status: 401
            });
        }

        const user = await getUserByToken(DB, token);

        if (!user) {
            return Response.json({
                ok: false,
                message: "登录已过期"
            }, {
                status: 401
            });
        }

        let posts = 0;
        let following = 0;
        let followers = 0;
        let likes = 0;

        try {
            const postResult = await DB.prepare(`
                SELECT COUNT(*) AS total
                FROM videos
                WHERE user_id = ?
            `).bind(user.id).first();

            posts = postResult?.total || 0;
        } catch (err) {
            console.error("posts count error:", err);
        }

        try {
            const followingResult = await DB.prepare(`
                SELECT COUNT(*) AS total
                FROM follows
                WHERE follower_id = ?
            `).bind(user.id).first();

            following = followingResult?.total || 0;
        } catch (err) {
            console.error("following count error:", err);
        }

        try {
            const followerResult = await DB.prepare(`
                SELECT COUNT(*) AS total
                FROM follows
                WHERE following_id = ?
            `).bind(user.id).first();

            followers = followerResult?.total || 0;
        } catch (err) {
            console.error("followers count error:", err);
        }

        try {
            const likeResult = await DB.prepare(`
                SELECT COUNT(*) AS total
                FROM likes l
                INNER JOIN videos v ON v.id = l.video_id
                WHERE v.user_id = ?
            `).bind(user.id).first();

            likes = likeResult?.total || 0;
        } catch (err) {
            console.error("likes count error:", err);
        }

        return Response.json({
            ok: true,
            user: {
                id: user.id,
                username: user.username || user.phone || user.email || "用户",
                email: user.email || "",
                phone: user.phone || "",
                bio: user.bio || "",
                avatar: user.avatar || ""
            },
            stats: {
                posts,
                following,
                followers,
                likes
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
