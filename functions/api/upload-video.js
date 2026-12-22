// ==============================================
// 上传本地视频到 GitHub 仓库
// POST /api/upload-video
// form-data:
//   video  : 视频文件
//   userId : 当前登录用户 ID
// ==============================================

export async function POST(request, env) {
  try {
    // 1. 读取表单
    const formData = await request.formData();
    const videoFile = formData.get("video");
    const userId = (formData.get("userId") || "").toString().trim();

    // 2. 基础校验
    if (!userId) {
      return Response.json(
        { ok: false, message: "Missing user" },
        { status: 400 }
      );
    }

    if (!videoFile || !(videoFile instanceof File)) {
      return Response.json(
        { ok: false, message: "Video file is required" },
        { status: 400 }
      );
    }

    // 允许的视频类型
    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime"
    ];

    if (!allowedTypes.includes(videoFile.type)) {
      return Response.json(
        { ok: false, message: "Only MP4 / WebM / MOV videos are allowed" },
        { status: 400 }
      );
    }

    // 临时限制：20 MB
    const MAX_SIZE = 20 * 1024 * 1024;

    if (videoFile.size > MAX_SIZE) {
      return Response.json(
        { ok: false, message: "Video must be smaller than 20 MB" },
        { status: 400 }
      );
    }

    // 3. 读取环境变量
    const githubToken = env.GITHUB_TOKEN;
    const owner = env.GITHUB_OWNER || "3L356";
    const repo = env.GITHUB_REPO || "DuanShiPi";
    const branch = env.GITHUB_BRANCH || "main";
    const videoDir = env.GITHUB_VIDEO_DIR || "frontend/user-videos";

    if (!githubToken) {
      return Response.json(
        { ok: false, message: "GITHUB_TOKEN is not configured" },
        { status: 500 }
      );
    }

    // 4. 生成文件名
    const originalName = videoFile.name || "video.mp4";
    let ext = originalName.split(".").pop().toLowerCase();

    if (!["mp4", "webm", "mov"].includes(ext)) {
      ext = "mp4";
    }

    const fileName =
      crypto.randomUUID().replace(/-/g, "") + "." + ext;

    // 仓库内文件路径
    const filePath = `${videoDir}/${fileName}`;

    // 5. 文件转 base64
    const arrayBuffer = await videoFile.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    let binary = "";
    const chunkSize = 8192;

    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }

    const base64Content = btoa(binary);

    // 6. 调用 GitHub Contents API
    const apiUrl =
      `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;

    const githubRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28"
      },
      body: JSON.stringify({
        message: `Upload video ${fileName}`,
        content: base64Content,
        branch: branch
      })
    });

    const githubData = await githubRes.json();

    if (!githubRes.ok) {
      return Response.json(
        {
          ok: false,
          message: githubData.message || "GitHub upload failed",
          github: githubData
        },
        { status: githubRes.status }
      );
    }

    // 站点访问路径
    const videoUrl = `/${filePath}`;

    return Response.json({
      ok: true,
      message: "Video uploaded successfully",
      videoUrl,
      fileName,
      filePath
    });

  } catch (err) {
    return Response.json(
      {
        ok: false,
        message: "Server error",
        error: err?.message || String(err),
        stack: err?.stack || ""
      },
      { status: 500 }
    );
  }
}

// 只允许 POST
export async function GET() {
  return Response.json(
    { ok: false, message: "Method not allowed" },
    { status: 405 }
  );
}
