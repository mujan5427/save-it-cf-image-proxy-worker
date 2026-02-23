export default {
  async fetch(request: Request, env: { MY_BUCKET: R2Bucket }, ctx: ExecutionContext): Promise<Response> {
    console.log('[Image Proxy] request', request.url);
    const url = new URL(request.url);
    const key = url.pathname.slice(url.pathname.lastIndexOf('/') + 1) ?? undefined;

    if (!key) {
      return new Response('Missing key', { status: 400 });
    }

    const object = await env.MY_BUCKET.get(key);
    if (!object) return new Response('Not found', { status: 404 });

    return new Response(object.body, {
      headers: {
        'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  },
};
