// functions/api/logout.js
import { getDB } from "./utils/db.js";
import { getTokenFromRequest, deleteSession } from "./utils/auth.js";

export async function onRequestPost(context) {
    try {
        const DB = getDB(context);
        const token = getTokenFromRequest(context.request);

        await deleteSession(DB, token);

        return Response.json({
            ok: true,
            message: "退出成功"
        });

    } catch (err) {
        console.error("logout error:", err);

        return Response.json({
            ok: false,
            message: "退出失败",
            error: String(err)
        }, {
            status: 500
        });
    }
}
