export async function onRequestGet(context) {
  const { DB } = context.env;

  if (!DB) {
    return Response.json({
      ok: false,
      message: "DB 绑定失败"
    }, { status: 500 });
  }

  const result = await DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table'"
  ).all();

  return Response.json({
    ok: true,
    tables: result.results
  });
}
