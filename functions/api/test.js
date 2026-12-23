export async function onRequest() {
  return new Response(
    JSON.stringify({
      ok: true,
      message: "function works",
      time: new Date().toISOString()
    }),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8"
      }
    }
  );
}
