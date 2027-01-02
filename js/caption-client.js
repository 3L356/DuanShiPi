// js/caption-client.js
// 自动字幕任务客户端

(function () {
    async function createAutoCaption(videoId, videoUrl, sourceLanguage) {
        const res = await fetch("/api/captions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "create",
                videoId,
                videoUrl,
                sourceLanguage
            })
        });

        const text = await res.text();
        let data;

        try {
            data = JSON.parse(text);
        } catch (e) {
            throw new Error("字幕接口返回格式错误");
        }

        if (!res.ok || !data.ok) {
            throw new Error(data.message || "创建字幕任务失败");
        }

        return data;
    }

    async function getCaptionStatus(videoId, language) {
        const query = new URLSearchParams({
            video_id: videoId
        });

        if (language) {
            query.set("lang", language);
        }

        const res = await fetch("/api/captions?" + query.toString());
        const data = await res.json();

        if (!res.ok || !data.ok) {
            throw new Error(data.message || "查询字幕状态失败");
        }

        return data;
    }

    async function waitCaptionDone(videoId, language, options = {}) {
        const interval = options.interval || 5000;
        const timeout = options.timeout || 10 * 60 * 1000;
        const start = Date.now();

        while (Date.now() - start < timeout) {
            const data = await getCaptionStatus(videoId, language);
            const caption = data.caption || (
                Array.isArray(data.captions) ? data.captions[0] : null
            );

            if (!caption) {
                await new Promise(resolve => setTimeout(resolve, interval));
                continue;
            }

            if (caption.status === "done") {
                return caption;
            }

            if (caption.status === "error") {
                throw new Error(caption.error_message || "字幕生成失败");
            }

            await new Promise(resolve => setTimeout(resolve, interval));
        }

        throw new Error("字幕生成超时");
    }

    window.CaptionClient = {
        createAutoCaption,
        getCaptionStatus,
        waitCaptionDone
    };
})();
