// functions/api/utils/auth.js

// 生成随机 token
export function generateToken() {
    const arr = new Uint8Array(32);
    crypto.getRandomValues(arr);
    return Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
}

// 从请求头提取 token
export function getTokenFromRequest(request) {
    const auth = request.headers.get("Authorization") || "";

    if (auth.startsWith("Bearer ")) {
        return auth.slice(7).trim();
    }

    return "";
}

// 根据 token 查询当前用户
export async function getUserByToken(DB, token) {
    if (!token) return null;

    try {
        const session = await DB.prepare(`
            SELECT
                s.user_id,
                s.expires_at,
                u.id AS uid,
                u.email,
                u.phone,
                u.bio,
                u.avatar
            FROM sessions s
            LEFT JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            LIMIT 1
        `).bind(token).first();

        if (!session) {
            console.log("auth: session not found");
            return null;
        }

        // expires_at 使用秒级时间戳
        const now = Math.floor(Date.now() / 1000);

        if (session.expires_at && session.expires_at < now) {
            console.log("auth: session expired");

            await DB.prepare(`
                DELETE FROM sessions
                WHERE token = ?
            `).bind(token).run();

            return null;
        }

        if (!session.uid) {
            console.log("auth: user not found");
            return null;
        }

        return {
            id: session.user_id,
            email: session.email || "",
            phone: session.phone || "",
            bio: session.bio || "",
            avatar: session.avatar || ""
        };

    } catch (err) {
        console.error("getUserByToken error:", err);
        return null;
    }
}

// 创建 session
export async function createSession(DB, userId) {
    const token = generateToken();

    // 秒级时间戳
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 60 * 60 * 24 * 30; // 30 天

    await DB.prepare(`
        INSERT INTO sessions (token, user_id, created_at, expires_at)
        VALUES (?, ?, ?, ?)
    `).bind(token, userId, now, expiresAt).run();

    return token;
}

// 删除 session
export async function deleteSession(DB, token) {
    if (!token) return;

    await DB.prepare(`
        DELETE FROM sessions
        WHERE token = ?
    `).bind(token).run();
}
