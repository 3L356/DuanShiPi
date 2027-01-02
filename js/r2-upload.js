// js/r2-upload.js
// 浏览器端 R2 上传工具：视频和字幕文件

(function () {
    async function getUploadUrl(file, type) {
        const userId = localStorage.getItem("userId") || "";

        if (!userId) {
            throw new Error("请先登录");
        }

        const res = await fetch("/api/get-upload-url", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId,
                fileName: file.name,
                contentType: file.type || (
                    type === "caption" ? "text/vtt" : "video/mp4"
                ),
                type: type || "video"
            })
        });

        const text = await res.text();
        let data;

        try {
            data = JSON.parse(text);
        } catch (e) {
            throw new Error("上传接口返回格式错误");
        }

        if (!res.ok || !data.ok) {
            throw new Error(data.message || "获取上传地址失败");
        }

        return data;
    }

    async function uploadToR2(file, type = "video") {
        const uploadInfo = await getUploadUrl(file, type);

        if (!uploadInfo.uploadUrl) {
            throw new Error("缺少 R2 上传地址");
        }

        const putRes = await fetch(uploadInfo.uploadUrl, {
            method: "PUT",
            headers: {
                "Content-Type": file.type || (
                    type === "caption" ? "text/vtt" : "video/mp4"
                )
            },
            body: file
        });

        if (!putRes.ok) {
            throw new Error("R2 上传失败：HTTP " + putRes.status);
        }

        return {
            publicUrl: uploadInfo.publicUrl || uploadInfo.objectKey || "",
            objectKey: uploadInfo.objectKey || "",
            uploadInfo
        };
    }

    window.R2Upload = {
        uploadToR2,
        getUploadUrl
    };
})();
