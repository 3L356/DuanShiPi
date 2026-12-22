import { AwsClient } from "aws4fetch";

export async function onRequest(context) {
    const { request, env } = context;

    // 只允许 POST
    if (request.method !== "POST") {
        return new Response(JSON.stringify({
            ok: false,
            message: "Method not allowed"
        }), {
            status: 405,
            headers: { "Content-Type": "application/json" }
        });
    }

    try {
        const body = await request.json();

        const userId = (body.userId || "").trim();
        const fileName = (body.fileName || "").trim();
        const contentType = (body.contentType || "video/mp4").trim();

        // 基础校验
        if (!userId) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Missing user"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        if (!fileName) {
            return new Response(JSON.stringify({
                ok: false,
                message: "File name is required"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 只允许视频类型
        const allowedTypes = [
            "video/mp4",
            "video/webm",
            "video/quicktime"
        ];

        if (!allowedTypes.includes(contentType)) {
            return new Response(JSON.stringify({
                ok: false,
                message: "Unsupported file type"
            }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 检查环境变量
        const accountId = env.R2_ACCOUNT_ID;
        const bucket = env.R2_BUCKET;
        const accessKeyId = env.R2_ACCESS_KEY_ID;
        const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
        const publicBaseUrl = env.R2_PUBLIC_BASE_URL;

        if (
            !accountId ||
            !bucket ||
            !accessKeyId ||
            !secretAccessKey ||
            !publicBaseUrl
        ) {
            return new Response(JSON.stringify({
                ok: false,
                message: "R2 environment variables are not configured"
            }), {
                status: 500,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 取文件后缀
        let ext = "mp4";
        const dotIndex = fileName.lastIndexOf(".");
        if (dotIndex !== -1) {
            ext = fileName.slice(dotIndex + 1).toLowerCase();
        }

        // 生成唯一对象路径
        const uniqueName = crypto.randomUUID().replace(/-/g, "") + "." + ext;
        const objectKey = `user-videos/${userId}/${uniqueName}`;

        // R2 S3 API 地址
        const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;

        // 初始化 R2 客户端
        const r2Client = new AwsClient({
            accessKeyId,
            secretAccessKey,
            service: "s3",
            region: "auto"
        });

        // 预签名有效期：1 小时
        const expiresIn = 3600;

        // 构造 PUT 请求地址
        const objectUrl = `${endpoint}/${bucket}/${objectKey}?X-Amz-Expires=${expiresIn}`;

        // 生成预签名
        const signedRequest = await r2Client.sign(
            new Request(objectUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": contentType
                }
            }),
            {
                aws: {
                    signQuery: true,
                    allHeaders: true
                }
            }
        );

        const uploadUrl = signedRequest.url;

        // 公开访问地址
        const encodedKey = objectKey
            .split("/")
            .map(encodeURIComponent)
            .join("/");

        const publicUrl = `${publicBaseUrl}/${encodedKey}`;

        return new Response(JSON.stringify({
            ok: true,
            uploadUrl,
            objectKey,
            publicUrl,
            expiresIn
        }), {
            headers: { "Content-Type": "application/json" }
        });

    } catch (err) {
        return new Response(JSON.stringify({
            ok: false,
            message: "Server error",
            error: err.message || String(err)
        }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
