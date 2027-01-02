// js/caption-worker.js
// 自动字幕后台处理模块（基础版）
//
// 注意：
// 1. 放在 js/ 目录时，它只是静态文件，不会自动运行。
// 2. 普通 Pages Function 没有系统 FFmpeg，不能直接从 MP4 提取音频。
// 3. 正式运行需要由 Queue、Cron、独立 Worker 或媒体处理服务调用。
// 4. 当前版本只处理任务状态；Whisper 部分需要可访问的 MP3/WAV。

const ALLOWED_LANGUAGES = [
    "zh", "en", "ru", "ja", "ko", "es", "fr", "de",
    "it", "pt", "ar", "hi", "id", "th", "vi", "tr",
    "nl", "pl", "uk", "sv", "fi", "da", "cs"
];

const MAX_RETRY = 3;
const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 MB

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
        }
    });
}

function getDB(env) {
    if (!env || !env.DB) {
        throw new Error("D1 binding DB is missing");
    }
    return env.DB;
}

function normalizeLanguage(lang) {
    const value = (lang || "").toString().trim().toLowerCase();
    return ALLOWED_LANGUAGES.includes(value) ? value : "en";
}

function isMp4(url) {
    return /\.mp4(\?.*)?$/i.test(url || "");
}

function isAudio(url) {
    return /\.(mp3|wav|m4a)(\?.*)?$/i.test(url || "");
}

// 领取任务：只有 pending 能改成 processing
async function claimCaptionTask(env, captionId) {
    const db = getDB(env);

    const result = await db.prepare(`
        UPDATE captions
        SET status = 'processing',
            updated_at = datetime('now')
        WHERE id = ?
          AND status = 'pending'
    `).bind(captionId).run();

    const changes = result.meta && typeof result.meta.changes === "number"
        ? result.meta.changes
        : 0;

    if (changes === 0) {
        return null;
    }

    return await db.prepare(`
        SELECT id, video_id, language, source_language,
               status, video_url, content, url, vtt_url,
               retry_count, error_message
        FROM captions
        WHERE id = ?
    `).bind(captionId).first();
}

async function getPendingTasks(env, limit = 10) {
    const db = getDB(env);

    return await db.prepare(`
        SELECT id, video_id, language, source_language,
               status, video_url, retry_count, created_at
        FROM captions
        WHERE status = 'pending'
        ORDER BY created_at ASC
        LIMIT ?
    `).bind(limit).all();
}

async function markError(env, captionId, message) {
    const db = getDB(env);

    await db.prepare(`
        UPDATE captions
        SET status = 'error',
            error_message = ?,
            retry_count = retry_count + 1,
            updated_at = datetime('now')
        WHERE id = ?
    `).bind(message, captionId).run();
}

async function markDone(env, captionId, content, vttUrl) {
    const db = getDB(env);

    await db.prepare(`
        UPDATE captions
        SET status = 'done',
            content = ?,
            vtt_url = ?,
            url = ?,
            error_message = NULL,
            updated_at = datetime('now')
        WHERE id = ?
    `).bind(content, vttUrl, vttUrl, captionId).run();
}

// 下载音频并转成 Base64
async function fetchAudioAsBase64(audioUrl) {
    const response = await fetch(audioUrl, {
        method: "GET",
        headers: {
            "Accept": "audio/mpeg, audio/wav, audio/x-wav, audio/mp4"
        }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch audio: HTTP " + response.status);
    }

    const contentType = response.headers.get("content-type") || "";
    const arrayBuffer = await response.arrayBuffer();

    if (arrayBuffer.byteLength > MAX_AUDIO_BYTES) {
        throw new Error("Audio file is too large");
    }

    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";
    const chunkSize = 0x8000;

    for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, i + chunkSize);
        binary += String.fromCharCode(...chunk);
    }

    return {
        base64: btoa(binary),
        contentType: contentType || "audio/mpeg",
        bytes: arrayBuffer.byteLength
    };
}

// 调用 Workers AI Whisper
async function transcribeWithWhisper(env, audioBase64, contentType, language) {
    if (!env.AI) {
        throw new Error("Workers AI binding AI is missing");
    }

    const dataUrl = `data:${contentType};base64,${audioBase64}`;

    const result = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
        audio: dataUrl,
        language: language || undefined,
        task: "transcribe",
        return_timestamps: true
    });

    return result;
}

// 将 Whisper segments 转成简单 VTT
function segmentsToVtt(segments) {
    if (!Array.isArray(segments) || segments.length === 0) {
        return "WEBVTT\n\n";
    }

    function formatTime(seconds) {
        const value = Number(seconds) || 0;
        const hours = Math.floor(value / 3600);
        const minutes = Math.floor((value % 3600) / 60);
        const secs = Math.floor(value % 60);
        const ms = Math.round((value - Math.floor(value)) * 1000);

        return [
            String(hours).padStart(2, "0"),
            String(minutes).padStart(2, "0"),
            String(secs).padStart(2, "0")
        ].join(":") + "." + String(ms).padStart(3, "0");
    }

    const lines = ["WEBVTT", ""];

    for (const segment of segments) {
        const start = formatTime(segment.start);
        const end = formatTime(segment.end);
        const text = (segment.text || "").trim();

        if (!text) continue;

        lines.push(`${start} --> ${end}`);
        lines.push(text);
        lines.push("");
    }

    return lines.join("\n");
}

// 处理单个任务
async function processCaptionTask(env, task) {
    const captionId = task.id;
    const videoUrl = task.video_url;
    const language = normalizeLanguage(task.language || task.source_language);

    if (!videoUrl) {
        await markError(env, captionId, "Missing video_url");
        return { ok: false, captionId, message: "Missing video_url" };
    }

    if (isMp4(videoUrl)) {
        await markError(
            env,
            captionId,
            "MP4 needs audio extraction before Whisper. Add FFmpeg, Media Transformations, or another media service."
        );

        return {
            ok: false,
            captionId,
            message: "MP4 audio extraction is not configured"
        };
    }

    if (!isAudio(videoUrl)) {
        await markError(env, captionId, "Unsupported media URL");
        return { ok: false, captionId, message: "Unsupported media URL" };
    }

    try {
        const audio = await fetchAudioAsBase64(videoUrl);
        const whisperResult = await transcribeWithWhisper(
            env,
            audio.base64,
            audio.contentType,
            language
        );

        const text = whisperResult.text || "";
        const vtt = segmentsToVtt(whisperResult.segments || []);

        // 当前先把 VTT 文本写入 url；正式版应上传 R2，再保存访问地址。
        await markDone(env, captionId, text, vtt);

        return {
            ok: true,
            captionId,
            videoId: task.video_id,
            language,
            text,
            vtt,
            model: "@cf/openai/whisper-large-v3-turbo"
        };
    } catch (err) {
        const message = err && err.message ? err.message : String(err);
        const retryCount = Number(task.retry_count) || 0;

        if (retryCount >= MAX_RETRY) {
            await markError(env, captionId, message);
        } else {
            const db = getDB(env);
            await db.prepare(`
                UPDATE captions
                SET status = 'pending',
                    error_message = ?,
                    retry_count = retry_count + 1,
                    updated_at = datetime('now')
                WHERE id = ?
            `).bind(message, captionId).run();
        }

        return {
            ok: false,
            captionId,
            message,
            retryCount
        };
    }
}

// 给 Cron / Queue / 测试接口调用
export async function runCaptionWorker(env, options = {}) {
    const limit = options.limit || 5;
    const captionId = options.captionId;

    if (captionId) {
        const task = await claimCaptionTask(env, captionId);

        if (!task) {
            return {
                ok: false,
                message: "Task not found or not pending",
                captionId
            };
        }

        return await processCaptionTask(env, task);
    }

    const tasks = await getPendingTasks(env, limit);
    const results = [];

    for (const task of tasks) {
        const claimed = await claimCaptionTask(env, task.id);
        if (claimed) {
            results.push(await processCaptionTask(env, claimed));
        }
    }

    return {
        ok: true,
        processed: results.length,
        results
    };
}

// 如果以后改成独立 Worker，可使用这个入口
export default {
    async fetch(request, env) {
        if (request.method === "OPTIONS") {
            return jsonResponse(null, 204);
        }

        const url = new URL(request.url);

        if (url.pathname === "/" || url.pathname === "/caption-worker") {
            const captionId = url.searchParams.get("captionId");
            const limit = Number(url.searchParams.get("limit")) || 5;

            const result = await runCaptionWorker(env, {
                captionId,
                limit
            });

            return jsonResponse(result);
        }

        return jsonResponse({
            ok: false,
            message: "Not found"
        }, 404);
    }
};
