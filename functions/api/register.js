// functions/api/register.js
// POST /api/register
// body: { account, password, region }

function generateToken() {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
}

async function createSession(DB, userId) {
  const token = generateToken();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + 60 * 60 * 24 * 30;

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
    let { account, password, region } = body;

    account = (account || "").trim();
    password = (password || "").trim();
    region = (region || "").trim();

    if (!account || !password || !region) {
      return Response.json(
        { ok: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { ok: false, message: "Password must be at least 6 characters" },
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

    if (!DB) {
      return Response.json(
        {
          ok: false,
          message: "Server error",
          error: "D1 binding DB not found"
        },
        { status: 500 }
      );
    }

    let existUser;

    if (isEmail) {
      existUser = await DB.prepare(
        "SELECT id FROM users WHERE email = ?"
      ).bind(account).first();
    } else {
      existUser = await DB.prepare(
        "SELECT id FROM users WHERE phone = ?"
      ).bind(account).first();
    }

    if (existUser) {
      return Response.json(
        { ok: false, message: "Account already registered" },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();

    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    const now = new Date().toISOString();

    if (isEmail) {
      await DB.prepare(`
        INSERT INTO users
          (id, email, phone, region, password, avatar, bio, is_new, posts, following, followers, likes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        userId,
        account,
        null,
        region,
        passwordHash,
        "",
        "",
        1,
        0,
        0,
        0,
        0,
        now
      ).run();
    } else {
      await DB.prepare(`
        INSERT INTO users
          (id, email, phone, region, password, avatar, bio, is_new, posts, following, followers, likes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        userId,
        null,
        account,
        region,
        passwordHash,
        "",
        "",
        1,
        0,
        0,
        0,
        0,
        now
      ).run();
    }

    const token = await createSession(DB, userId);

    return Response.json({
      ok: true,
      message: "Registration successful",
      token,
      user: {
        id: userId,
        account,
        region
      }
    });

  } catch (err) {
    console.error("Register error:", err);

    const errStr = String(err);

    if (errStr.includes("UNIQUE constraint failed")) {
      return Response.json(
        {
          ok: false,
          message: "Account already registered",
          error: errStr
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        ok: false,
        message: "Server error",
        error: errStr,
        stack: err && err.stack ? err.stack : ""
      },
      { status: 500 }
    );
  }
}
