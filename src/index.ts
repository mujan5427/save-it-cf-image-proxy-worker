export default {
  async fetch(request: Request, env: { MY_BUCKET: R2Bucket }, ctx: ExecutionContext): Promise<Response> {
    console.log('[Image Proxy] request', request.url);
    const cache = caches.default;
    const url = new URL(request.url);

    const cacheKey = new Request(url.toString(), request);

    let response = await cache.match(cacheKey);
    if (response) {
      return response;
    }

    const key = url.pathname.slice(url.pathname.lastIndexOf('/') + 1) ?? undefined;
    if (!key) {
      return new Response('Missing key', { status: 400 });
    }

    const object = await env.MY_BUCKET.get(key);
    if (!object) {
      return new Response('Not found', { status: 404 });
    }

    response = new Response(object.body, {
      headers: {
        'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400',
      },
    });

    ctx.waitUntil(cache.put(cacheKey, response.clone()));

    return response;
  },
};
