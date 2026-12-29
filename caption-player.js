// ==============================================
// caption-player.js
// 字幕加载、解析、显示
// 跟随 app_lang
// ==============================================

const CAPTION_LANGS = [
  "zh",
  "en",
  "ru",
  "ja",
  "ko",
  "es",
  "fr",
  "de",
  "it",
  "pt",
  "ar",
  "hi",
  "id",
  "th",
  "vi",
  "tr",
  "nl",
  "pl",
  "uk",
  "sv",
  "fi",
  "da",
  "cs"
];

function normalizeCaptionLang(lang) {
  if (!lang) return "en";

  let value = String(lang).toLowerCase().trim();

  if (value.startsWith("zh")) return "zh";
  if (value.startsWith("en")) return "en";
  if (value.startsWith("ru")) return "ru";
  if (value.startsWith("ja")) return "ja";
  if (value.startsWith("ko")) return "ko";
  if (value.startsWith("es")) return "es";
  if (value.startsWith("fr")) return "fr";
  if (value.startsWith("de")) return "de";
  if (value.startsWith("it")) return "it";
  if (value.startsWith("pt")) return "pt";
  if (value.startsWith("ar")) return "ar";
  if (value.startsWith("hi")) return "hi";
  if (value.startsWith("id")) return "id";
  if (value.startsWith("th")) return "th";
  if (value.startsWith("vi")) return "vi";
  if (value.startsWith("tr")) return "tr";
  if (value.startsWith("nl")) return "nl";
  if (value.startsWith("pl")) return "pl";
  if (value.startsWith("uk")) return "uk";
  if (value.startsWith("sv")) return "sv";
  if (value.startsWith("fi")) return "fi";
  if (value.startsWith("da")) return "da";
  if (value.startsWith("cs")) return "cs";

  if (CAPTION_LANGS.includes(value)) {
    return value;
  }

  const shortLang = value.slice(0, 2);

  if (CAPTION_LANGS.includes(shortLang)) {
    return shortLang;
  }

  return "en";
}

function timestampToSeconds(timestamp) {
  const parts = String(timestamp).trim().replace(",", ".").split(":");

  if (parts.length !== 3) return 0;

  const hours = Number(parts[0]) || 0;
  const minutes = Number(parts[1]) || 0;
  const seconds = Number(parts[2]) || 0;

  return hours * 3600 + minutes * 60 + seconds;
}

function parseCaption(content) {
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

function getCurrentLang() {
  const saved = localStorage.getItem("app_lang");

  if (saved) {
    return normalizeCaptionLang(saved);
  }

  const navLang = navigator.language || navigator.userLanguage || "en";

  return normalizeCaptionLang(navLang);
}

class CaptionPlayer {
  constructor(videoElement, captionElement) {
    this.video = videoElement;
    this.captionElement = captionElement;
    this.cues = [];
    this.currentIndex = -1;
    this.currentVideoId = null;
    this.currentLang = null;

    this.video.addEventListener("timeupdate", () => {
      this.updateCaption();
    });

    this.video.addEventListener("seeked", () => {
      this.currentIndex = -1;
      this.updateCaption();
    });
  }

  setCues(cues) {
    this.cues = Array.isArray(cues) ? cues : [];
    this.currentIndex = -1;
    this.updateCaption();
  }

  clear() {
    this.cues = [];
    this.currentIndex = -1;
    this.currentVideoId = null;
    this.currentLang = null;
    this.captionElement.textContent = "";
  }

  updateCaption() {
    const currentTime = this.video.currentTime;
    let foundIndex = -1;

    for (let i = 0; i < this.cues.length; i++) {
      const cue = this.cues[i];

      if (
        currentTime >= cue.start &&
        currentTime <= cue.end
      ) {
        foundIndex = i;
        break;
      }
    }

    if (foundIndex === this.currentIndex) return;

    this.currentIndex = foundIndex;

    if (foundIndex === -1) {
      this.captionElement.textContent = "";
      return;
    }

    this.captionElement.textContent = this.cues[foundIndex].text;
  }

  async loadCaption(videoId, lang) {
    try {
      const targetLang = normalizeCaptionLang(lang || getCurrentLang());

      this.currentVideoId = videoId;
      this.currentLang = targetLang;

      const res = await fetch(
        `/api/captions?video_id=${encodeURIComponent(videoId)}&lang=${encodeURIComponent(targetLang)}`
      );

      const data = await res.json();

      if (!data.ok || !data.caption) {
        this.clear();
        return null;
      }

      const cues = parseCaption(data.caption.content);
      this.setCues(cues);

      return data.caption;
    } catch (err) {
      console.error("加载字幕失败：", err);
      this.clear();
      return null;
    }
  }

  async reloadCaption() {
    if (!this.currentVideoId) return null;

    const lang = getCurrentLang();

    return await this.loadCaption(this.currentVideoId, lang);
  }
}

// ==============================================
// 全局字幕实例
// ==============================================

let captionPlayer = null;

function initCaptionPlayer(video, captionBox) {
  if (!video || !captionBox) return null;

  captionPlayer = new CaptionPlayer(video, captionBox);

  return captionPlayer;
}

// ==============================================
// 语言切换事件
// ==============================================

function changeAppLang(lang) {
  const normalized = normalizeCaptionLang(lang);

  localStorage.setItem("app_lang", normalized);

  // 更新界面
  if (typeof renderLang === "function") {
    renderLang();
  }

  // 更新字幕
  if (captionPlayer) {
    captionPlayer.reloadCaption();
  }

  // 通知其他模块
  window.dispatchEvent(
    new CustomEvent("app-lang-changed", {
      detail: {
        lang: normalized
      }
    })
  );
}

// 监听其他地方触发的语言变化
window.addEventListener("app-lang-changed", async () => {
  if (captionPlayer) {
    await captionPlayer.reloadCaption();
  }
});

window.CAPTION_LANGS = CAPTION_LANGS;
window.CaptionPlayer = CaptionPlayer;
window.captionPlayer = captionPlayer;
window.initCaptionPlayer = initCaptionPlayer;
window.parseCaption = parseCaption;
window.getCurrentLang = getCurrentLang;
window.normalizeCaptionLang = normalizeCaptionLang;
window.changeAppLang = changeAppLang;
