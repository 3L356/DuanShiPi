export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const testKey = url.searchParams.get("key");
  const audioUrl = url.searchParams.get("audioUrl");
  const captionId = url.searchParams.get("captionId");
  const language = url.searchParams.get("language") || "auto";

  if (!env.TEST_CAPTION_KEY) {
    return json({
      ok: false,
      error: "TEST_CAPTION_KEY is not configured"
    }, 500);
  }

  if (!testKey || testKey !== env.TEST_CAPTION_KEY) {
    return json({
      ok: false,
      error: "Invalid or missing test key"
    }, 401);
  }

  let caption = null;

  if (captionId) {
    const result = await env.DB.prepare(
      `SELECT
        id,
        video_id,
        language,
        source_language,
        content,
        url,
        is_original,
        status,
        error_message,
        retry_count
      FROM captions
      WHERE id = ?
      LIMIT 1`
    ).bind(captionId).first();

    caption = result || null;

    if (!caption) {
      return json({
        ok: false,
        error: "Caption record not found",
        captionId
      }, 404);
    }
  }

  if (!audioUrl) {
    return json({
      ok: true,
      message: "Caption record loaded; no audioUrl supplied",
      caption
    });
  }

  let audioResponse;

  try {
    audioResponse = await fetch(audioUrl, {
      method: "GET",
      headers: {
        "User-Agent": "LoopPlay-Caption-Test/1.0"
      }
    });
  } catch (error) {
    return json({
      ok: false,
      error: "Failed to fetch audio",
      detail: String(error),
      captionId: caption?.id || null
    }, 502);
  }

  if (!audioResponse.ok) {
    return json({
      ok: false,
      error: `Audio fetch failed: HTTP ${audioResponse.status}`,
      captionId: caption?.id || null
    }, 502);
  }

  const contentType = audioResponse.headers.get("content-type") || "audio/mpeg";
  const audioBuffer = await audioResponse.arrayBuffer();
  const audioBytes = new Uint8Array(audioBuffer);

  if (audioBytes.byteLength > 20 * 1024 * 1024) {
    return json({
      ok: false,
      error: "Audio file exceeds 20 MB test limit",
      captionId: caption?.id || null
    }, 413);
  }

  const base64 = arrayBufferToBase64(audioBuffer);
  const mimeType = contentType.includes("wav")
    ? "audio/wav"
    : contentType.includes("mpeg") || contentType.includes("mp3")
      ? "audio/mpeg"
      : "audio/mpeg";

  let aiResult;

  try {
    aiResult = await env.AI.run(
      "@cf/openai/whisper-large-v3-turbo",
      {
        audio: base64,
        language: language === "auto" ? undefined : language
      }
    );
  } catch (error) {
    if (caption) {
      await updateCaptionError(env, caption, String(error));
    }

    return json({
      ok: false,
      error: "Whisper request failed",
      detail: String(error),
      captionId: caption?.id || null
    }, 500);
  }

  const text = aiResult?.text || "";
  const vtt = buildVttFromSegments(aiResult?.segments || [], aiResult?.text || "");
  const detectedLanguage = aiResult?.transcription_info?.language || language;

  let updatedCaption = null;

  if (caption) {
    try {
      await env.DB.prepare(
        `UPDATE captions
         SET language = ?,
             content = ?,
             url = ?,
             status = 'done',
             error_message = NULL,
             updated_at = datetime('now')
         WHERE id = ?
           AND status IN ('pending', 'error', 'processing')`
      ).bind(
        detectedLanguage,
        text,
        vtt,
        caption.id
      ).run();

      updatedCaption = await env.DB.prepare(
        `SELECT
          id,
          video_id,
          language,
          source_language,
          content,
          url,
          status,
          error_message,
          retry_count,
          updated_at
        FROM captions
        WHERE id = ?
        LIMIT 1`
      ).bind(caption.id).first();
    } catch (error) {
      return json({
        ok: false,
        error: "Failed to update caption",
        detail: String(error),
        captionId: caption.id,
        whisperText: text
      }, 500);
    }
  }

  return json({
    ok: true,
    model: "@cf/openai/whisper-large-v3-turbo",
    captionId: caption?.id || null,
    videoId: caption?.video_id || null,
    contentType,
    audioBytes: audioBytes.byteLength,
    text,
    vtt,
    caption: updatedCaption,
    raw: aiResult
  });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const CHUNK_SIZE = 0x8000;
  let binary = "";

  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const chunk = bytes.subarray(i, i + CHUNK_SIZE);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

function formatTimestamp(seconds) {
  const total = Math.max(0, Number(seconds) || 0);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = Math.floor(total % 60);
  const ms = Math.round((total - Math.floor(total)) * 1000);

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

function buildVttFromSegments(segments, fallbackText) {
  if (!Array.isArray(segments) || segments.length === 0) {
    return `WEBVTT\n\n${formatTimestamp(0)} --> ${formatTimestamp(5)}\n${fallbackText}\n`;
  }

  const cues = segments.map((segment) => {
    const start = formatTimestamp(segment.start);
    const end = formatTimestamp(segment.end);
    const text = String(segment.text || "").trim();
    return `${start} --> ${end}\n${text}`;
  });

  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}

async function updateCaptionError(env, caption, errorMessage) {
  try {
    await env.DB.prepare(
      `UPDATE captions
       SET status = 'error',
           error_message = ?,
           retry_count = retry_count + 1,
           updated_at = datetime('now')
       WHERE id = ?`
    ).bind(
      String(errorMessage).slice(0, 1000),
      caption.id
    ).run();
  } catch {
    // 写错误状态失败时，不覆盖原始异常
  }
}
