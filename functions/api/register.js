// functions/api/register.js
// POST /api/register
// body: { account, password, region }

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
        "",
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
        "",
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

    return Response.json({
      ok: true,
      message: "Registration successful",
      user: {
        id: userId,
        account: account,
        region: region
      }
    });

  } catch (err) {
    return Response.json(
      { ok: false, message: "Server error", error: String(err) },
      { status: 500 }
    );
  }
}
