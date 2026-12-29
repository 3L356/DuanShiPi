// functions/api/translate-caption.js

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

function timestampToSeconds(timestamp) {
    const parts = timestamp.trim().replace(",", ".").split(":");

    if (parts.length !== 3) return 0;

    const hours = Number(parts[0]) || 0;
    const minutes = Number(parts[1]) || 0;
    const seconds = Number(parts[2]) || 0;

    return hours * 3600 + minutes * 60 + seconds;
}

function secondsToTimestamp(seconds) {
    const total = Math.max(0, Math.floor(seconds * 1000));
    const hours = Math.floor(total / 3600000);
    const minutes = Math.floor((total % 3600000) / 60000);
    const secs = Math.floor((total % 60000) / 1000);
    const ms = total % 1000;

    const h = String(hours).padStart(2, "0");
    const m = String(minutes).padStart(2, "0");
    const s = String(secs).padStart(2, "0");
    const milli = String(ms).padStart(3, "0");

    return `${h}:${m}:${s}.${milli}`;
}

export function parseCaption(content) {
    const lines = String(content || "").split(/\r?\n/);
    const cues = [];

    let i = 0;

    while (i < lines.length) {
        const line = lines[i].trim();

        if (!line || line === "WEBVTT") {
            i++;
            continue;
        }

        if (/^\d+$/.test(line)) {
            i++;
            continue;
        }

        if (line.includes("-->")) {
            const timeParts = line.split("-->");
            const start = timestampToSeconds(timeParts[0]);
            const end = timestampToSeconds(timeParts[1]);
            const textLines = [];

            i++;

            while (
                i < lines.length &&
                lines[i].trim() !== ""
            ) {
                textLines.push(lines[i]);
                i++;
            }

            cues.push({
                start,
                end,
                text: textLines.join("\n")
            });
        } else {
            i++;
        }
    }

    return cues;
}

export function buildVTT(cues) {
    let output = "WEBVTT\n\n";

    for (const cue of cues) {
        output += `${secondsToTimestamp(cue.start)} --> ${secondsToTimestamp(cue.end)}\n`;
        output += `${cue.text}\n\n`;
    }

    return output;
}

// 后面替换成你自己的翻译服务
async function translateText(text, sourceLanguage, targetLanguage) {
    if (!text || !text.trim()) return text;

    // 示例：
    // const res = await fetch("翻译接口地址", {
    //     method: "POST",
    //     headers: {
    //         "Content-Type": "application/json"
    //     },
    //     body: JSON.stringify({
    //         text,
    //         source: sourceLanguage,
    //         target: targetLanguage
    //     })
    // });
    //
    // const data = await res.json();
    // return data.translated || text;

    // 暂时原样返回
    return text;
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
        const videoId = body.video_id;
        const sourceLanguage = body.source_language;
        const targetLanguage = body.target_language;
        const sourceCaptionId = body.source_caption_id;

        if (!videoId) {
            return Response.json({
                ok: false,
                message: "缺少 video_id"
            }, {
                status: 400
            });
        }

        if (!targetLanguage) {
            return Response.json({
                ok: false,
                message: "缺少 target_language"
            }, {
                status: 400
            });
        }

        let sourceCaption;

        if (sourceCaptionId) {
            sourceCaption = await DB.prepare(`
                SELECT
                    id,
                    video_id,
                    language,
                    content
                FROM captions
                WHERE id = ?
                LIMIT 1
            `).bind(sourceCaptionId).first();
        } else {
            sourceCaption = await DB.prepare(`
                SELECT
                    id,
                    video_id,
                    language,
                    content
                FROM captions
                WHERE video_id = ?
                  AND is_original = 1
                LIMIT 1
            `).bind(videoId).first();
        }

        if (!sourceCaption) {
            return Response.json({
                ok: false,
                message: "没有找到原始字幕"
            }, {
                status: 404
            });
        }

        const realSourceLanguage = sourceLanguage || sourceCaption.language;

        if (realSourceLanguage === targetLanguage) {
            return Response.json({
                ok: false,
                message: "源语言和目标语言相同"
            }, {
                status: 400
            });
        }

        const oldCaption = await DB.prepare(`
            SELECT id
            FROM captions
            WHERE video_id = ?
              AND language = ?
            LIMIT 1
        `).bind(videoId, targetLanguage).first();

        if (oldCaption) {
            return Response.json({
                ok: true,
                message: "该语言字幕已经存在",
                id: oldCaption.id
            });
        }

        const cues = parseCaption(sourceCaption.content);

        if (cues.length === 0) {
            return Response.json({
                ok: false,
                message: "原始字幕内容无法解析"
            }, {
                status: 400
            });
        }

        const translatedCues = [];

        for (const cue of cues) {
            const translatedText = await translateText(
                cue.text,
                realSourceLanguage,
                targetLanguage
            );

            translatedCues.push({
                start: cue.start,
                end: cue.end,
                text: translatedText
            });
        }

        const translatedContent = buildVTT(translatedCues);
        const id = generateId();
        const now = Date.now();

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
            targetLanguage,
            realSourceLanguage,
            translatedContent,
            null,
            0,
            "done",
            now,
            now
        ).run();

        return Response.json({
            ok: true,
            message: "字幕翻译完成",
            id,
            language: targetLanguage
        });

    } catch (err) {
        console.error("translate-caption error:", err);

        return Response.json({
            ok: false,
            message: "字幕翻译失败",
            error: String(err)
        }, {
            status: 500
        });
    }
}
