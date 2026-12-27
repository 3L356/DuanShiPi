// functions/api/login.js
// POST /api/login
// body: { account, password }

function generateToken() {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
}

async function createSession(DB, userId) {
  const token = generateToken();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + 60 * 60 * 24 * 30; // 30 天

  await DB.prepare(`
    INSERT INTO sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).bind(token, userId, now, expiresAt).run();

  return token;
}

export async function onRequestPost(context) {
  const { DB } = context.env;

  try {
    const body = await context.request.json();
    let { account, password } = body;

    account = (account || "").trim();
    password = (password || "").trim();

    if (!account || !password) {
      return Response.json(
        { ok: false, message: "Please enter account and password" },
        { status: 400 }
      );
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account);
    const isPhone = /^\+?[0-9]{6,15}$/.test(account);

    if (!isEmail && !isPhone) {
      return Response.json(
        { ok: false, message: "Invalid account format" },
        { status: 400 }
      );
    }

    let user;

    if (isEmail) {
      user = await DB.prepare(`
        SELECT
          id, email, phone, region, password,
          avatar, bio, is_new,
          posts, following, followers, likes
        FROM users
        WHERE email = ?
      `).bind(account).first();
    } else {
      user = await DB.prepare(`
        SELECT
          id, email, phone, region, password,
          avatar, bio, is_new,
          posts, following, followers, likes
        FROM users
        WHERE phone = ?
      `).bind(account).first();
    }

    if (!user) {
      return Response.json(
        { ok: false, message: "Account not found" },
        { status: 404 }
      );
    }

    // 计算密码哈希
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    if (user.password !== passwordHash) {
      return Response.json(
        { ok: false, message: "Incorrect password" },
        { status: 401 }
      );
    }

    // 创建登录会话
    const token = await createSession(DB, user.id);

    return Response.json({
      ok: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email || "",
        phone: user.phone || "",
        region: user.region || "",
        avatar: user.avatar || "",
        bio: user.bio || "",
        is_new: user.is_new,
        posts: user.posts || 0,
        following: user.following || 0,
        followers: user.followers || 0,
        likes: user.likes || 0
      }
    });

  } catch (err) {
    return Response.json(
      { ok: false, message: "Server error", error: String(err) },
      { status: 500 }
    );
  }
}
