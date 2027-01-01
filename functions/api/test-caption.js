// functions/api/test-caption.js
// 仅用于测试单条字幕识别，后续可删除整个文件。

const MODEL = "@cf/openai/whisper-large-v3-turbo";
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function getParam(url, name) {
  return url.searchParams.get(name) || "";
}

function checkKey(request, env) {
  const url = new URL(request.url);
  const provided = getParam(url, "key");
  const expected = env.TEST_CAPTION_KEY || "";

  if (!expected) {
    return {
      ok: false,
      response: jsonResponse(
        {
          ok: false,
          error: "TEST_CAPTION_KEY is not configured"
        },
        500
      )
    };
  }

  if (!provided || provided !== expected) {
    return {
      ok: false,
      response: jsonResponse(
        {
          ok: false,
          error: "Invalid or missing test key"
        },
        401
      )
    };
  }

  return { ok: true };
}

async function updateCaption(env, captionId, fields) {
  if (!env.DB) {
    throw new Error("D1 binding DB is missing");
  }

  const sets = [];
  const values = [];

  if (fields.status !== undefined) {
    sets.push("status = ?");
    values.push(fields.status);
  }

  if (fields.content !== undefined) {
    sets.push("content = ?");
    values.push(fields.content);
  }

  if (fields.error_message !== undefined) {
    sets.push("error_message = ?");
    values.push(fields.error_message);
  }

  if (fields.retry_count !== undefined) {
    sets.push("retry_count = ?");
    values.push(fields.retry_count);
  }

  sets.push("updated_at = ?");
  values.push(Date.now());

  values.push(captionId);

  const sql = `
    UPDATE captions
    SET ${sets.join(", ")}
    WHERE id = ?
  `;

  return env.DB.prepare(sql).bind(...values).run();
}

async function getRecentCaptions(env, limit = 5) {
  if (!env.DB) {
    throw new Error("D1 binding DB is missing");
  }

  const result = await env.DB.prepare(
    `
    SELECT
      id,
      video_id,
      language,
      source_language,
      status,
      retry_count,
      created_at
    FROM captions
    ORDER BY created_at DESC
    LIMIT ?
    `
  )
    .bind(limit)
    .all();

  return result.results || [];
}

async function getCaption(env, captionId) {
  if (!env.DB) {
    throw new Error("D1 binding DB is missing");
  }

  let caption;

  if (captionId) {
    caption = await env.DB.prepare(
      `
      SELECT
        id,
        video_id,
        language,
        source_language,
        content,
        status,
        retry_count,
        created_at
      FROM captions
      WHERE id = ?
      LIMIT 1
      `
    )
      .bind(captionId)
      .first();

    if (!caption) {
      const recent = await getRecentCaptions(env, 5);

      const error = new Error(`Caption not found: ${captionId}`);
      error.recentCaptions = recent;
      throw error;
    }
  } else {
    caption = await env.DB.prepare(
      `
      SELECT
        id,
        video_id,
        language,
        source_language,
        content,
        status,
        retry_count,
        created_at
      FROM captions
      ORDER BY created_at DESC
      LIMIT 1
      `
    ).first();

    if (!caption) {
      throw new Error("No caption records found in captions table");
    }
  }

  const video = await env.DB.prepare(
    `
    SELECT
      id,
      video_url,
      caption_mode,
      source_language
    FROM videos
    WHERE id = ?
    LIMIT 1
    `
  )
    .bind(caption.video_id)
    .first();

  return { caption, video };
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

async function fetchAudio(audioUrl) {
  let parsed;

  try {
    parsed = new URL(audioUrl);
  } catch {
    throw new Error("Invalid audioUrl");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("audioUrl must use HTTP or HTTPS");
  }

  const response = await fetch(parsed.toString(), {
    method: "GET",
    headers: {
      Accept: "audio/*"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch audio: HTTP ${response.status}`);
  }

  const contentType = response.headers.get("Content-Type") || "";
  const declaredLength = Number(
    response.headers.get("Content-Length") || 0
  );

  if (declaredLength > MAX_AUDIO_BYTES) {
    throw new Error("Audio is too large for this test endpoint");
  }

  const buffer = await response.arrayBuffer();

  if (buffer.byteLength > MAX_AUDIO_BYTES) {
    throw new Error("Audio exceeds the maximum test size");
  }

  return {
    buffer,
    contentType,
    base64: arrayBufferToBase64(buffer)
  };
}

async function runWhisper(env, audio, language) {
  if (!env.AI) {
    throw new Error("Workers AI binding AI is missing");
  }

  const input = {
    audio: audio.base64
  };

  if (language && language !== "auto") {
    input.language = language;
  }

  const result = await env.AI.run(MODEL, input);
  const text =
    result?.text ||
    result?.transcription ||
    (typeof result === "string" ? result : "");

  if (!text || !text.trim()) {
    throw new Error("Whisper returned no text");
  }

  return {
    text: text.trim(),
    raw: result
  };
}

export async function onRequestGet({ request, env }) {
  let captionIdForError = "";

  try {
    const auth = checkKey(request, env);
    if (!auth.ok) {
      return auth.response;
    }

    const url = new URL(request.url);
    const captionId = getParam(url, "captionId");
    const directAudioUrl = getParam(url, "audioUrl");
    const queryLanguage = getParam(url, "language");

    captionIdForError = captionId;

    let caption = null;
    let video = null;
    let audioUrl = directAudioUrl;
    let language = queryLanguage || "auto";

    // 只要不是直接测试音频，就读取字幕记录。
    // 不传 captionId 时，自动读取最新记录。
    if (!directAudioUrl) {
      const data = await getCaption(env, captionId);
      caption = data.caption;
      video = data.video;

      captionIdForError = caption.id;

      language =
        queryLanguage ||
        caption.source_language ||
        caption.language ||
        video?.source_language ||
        "auto";

      audioUrl = video?.video_url || "";

      if (!audioUrl) {
        throw new Error("No video_url found for this caption record");
      }

      const lowerUrl = audioUrl.toLowerCase().split("?")[0];

      if (lowerUrl.endsWith(".mp4")) {
        await updateCaption(env, caption.id, {
          status: "error",
          error_message:
            "MP4 cannot be decoded directly by this test endpoint. Provide an MP3/WAV URL or add audio extraction."
        });

        return jsonResponse(
          {
            ok: false,
            error:
              "The stored file is MP4. This first test needs an MP3/WAV URL or an audio extraction service.",
            captionId: caption.id,
            videoId: caption.video_id
          },
          400
        );
      }

      if (caption.status === "processing") {
        throw new Error("Caption is already processing");
      }

      await updateCaption(env, caption.id, {
        status: "processing",
        error_message: ""
      });
    } else if (!captionId) {
      // 直接测试音频时，captionId 可以为空。
      language = queryLanguage || "auto";
    }

    if (!audioUrl) {
      return jsonResponse(
        {
          ok: false,
          error: "Provide captionId or audioUrl"
        },
        400
      );
    }

    const audio = await fetchAudio(audioUrl);
    const transcription = await runWhisper(env, audio, language);

    if (caption) {
      await updateCaption(env, caption.id, {
        status: "done",
        content: transcription.text,
        error_message: "",
        retry_count: Number(caption.retry_count || 0)
      });
    }

    return jsonResponse({
      ok: true,
      model: MODEL,
      captionId: caption?.id || null,
      videoId: video?.id || null,
      contentType: audio.contentType,
      audioBytes: audio.buffer.byteLength,
      text: transcription.text,
      raw: transcription.raw
    });
  } catch (error) {
    const message = error?.message || String(error);
    const url = new URL(request.url);
    const captionId = getParam(url, "captionId") || captionIdForError;

    const responseData = {
      ok: false,
      error: message
    };

    if (error.recentCaptions) {
      responseData.recentCaptions = error.recentCaptions;
    }

    if (captionId && env.DB) {
      try {
        const current = await env.DB.prepare(
          "SELECT retry_count FROM captions WHERE id = ? LIMIT 1"
        )
          .bind(captionId)
          .first();

        await updateCaption(env, captionId, {
          status: "error",
          error_message: message,
          retry_count: Number(current?.retry_count || 0) + 1
        });
      } catch {
        // 如果数据库更新失败，仍然返回原始错误。
      }
    }

    return jsonResponse(responseData, 500);
  }
}
