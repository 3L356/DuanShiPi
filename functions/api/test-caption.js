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

async function getCaption(env, captionId) {
  if (!env.DB) {
    throw new Error("D1 binding DB is missing");
  }

  const caption = await env.DB.prepare(
    `
    SELECT
      id,
      video_id,
      language,
      source_language,
      content,
      status,
      retry_count
    FROM captions
    WHERE id = ?
    LIMIT 1
    `
  )
    .bind(captionId)
    .first();

  if (!caption) {
    throw new Error(`Caption not found: ${captionId}`);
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
  try {
    const auth = checkKey(request, env);
    if (!auth.ok) {
      return auth.response;
    }

    const url = new URL(request.url);
    const captionId = getParam(url, "captionId");
    const directAudioUrl = getParam(url, "audioUrl");
    const queryLanguage = getParam(url, "language");

    let caption = null;
    let video = null;
    let audioUrl = directAudioUrl;
    let language = queryLanguage || "auto";

    if (captionId) {
      const data = await getCaption(env, captionId);
      caption = data.caption;
      video = data.video;

      language =
        queryLanguage ||
        caption.source_language ||
        caption.language ||
        video?.source_language ||
        "auto";

      if (!directAudioUrl) {
        audioUrl = video?.video_url || "";
      }

      if (!audioUrl) {
        throw new Error("No audio or video URL found");
      }

      const lowerUrl = audioUrl.toLowerCase().split("?")[0];

      if (lowerUrl.endsWith(".mp4")) {
        await updateCaption(env, captionId, {
          status: "error",
          error_message:
            "MP4 cannot be decoded directly by this test endpoint. Provide an MP3/WAV URL or add audio extraction."
        });

        return jsonResponse(
          {
            ok: false,
            error:
              "The stored file is MP4. This first test needs an MP3/WAV URL or an audio extraction service.",
            captionId,
            videoId: caption.video_id
          },
          400
        );
      }

      if (caption.status === "processing") {
        throw new Error("Caption is already processing");
      }

      await updateCaption(env, captionId, {
        status: "processing",
        error_message: ""
      });
    } else if (!audioUrl) {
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

    if (captionId) {
      await updateCaption(env, captionId, {
        status: "done",
        content: transcription.text,
        error_message: "",
        retry_count: Number(caption?.retry_count || 0)
      });
    }

    return jsonResponse({
      ok: true,
      model: MODEL,
      captionId: captionId || null,
      videoId: video?.id || null,
      contentType: audio.contentType,
      audioBytes: audio.buffer.byteLength,
      text: transcription.text,
      raw: transcription.raw
    });
  } catch (error) {
    const message = error?.message || String(error);
    const url = new URL(request.url);
    const captionId = getParam(url, "captionId");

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

    return jsonResponse(
      {
        ok: false,
        error: message
      },
      500
    );
  }
}
