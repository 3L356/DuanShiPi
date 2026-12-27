// functions/api/_middleware.js

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://loopplay-bsl.pages.dev",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};

export async function onRequest(context) {
  const { request } = context;

  // 处理浏览器预检请求
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }

  // 继续执行对应的接口文件
  const response = await context.next();

  // 给接口返回结果统一加上 CORS
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}
