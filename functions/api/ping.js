// GET /api/ping
export function onRequestGet() {
  return Response.json({
    ok: true,
    message: "后端正常运行",
    time: new Date().toISOString()
  });
}
