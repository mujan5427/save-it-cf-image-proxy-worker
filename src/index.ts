export default {
  async fetch(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return new Response('Missing url', { status: 400 });
    }

    // 只允許 HTTPS，避免被當開放代理
    let parsed: URL;
    try {
      parsed = new URL(imageUrl);
      if (parsed.protocol !== 'https:') {
        return new Response('Only https URLs allowed', { status: 400 });
      }
    } catch {
      return new Response('Invalid url', { status: 400 });
    }

    const res = await fetch(imageUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
        // Instagram CDN 常檢查 Referer，用 instagram.com 較容易通過
        Referer: 'https://www.instagram.com/',
      },
    });

    // 把 res 轉成可讀物件（body 是 stream 無法序列化）
    console.log('[Image Proxy] res 內容:', {
      url: res.url,
      status: res.status,
      statusText: res.statusText,
      ok: res.ok,
      redirected: res.redirected,
      type: res.type,
      bodyUsed: res.bodyUsed,
      headers: Object.fromEntries(res.headers.entries()),
    });

    if (!res.ok) {
      return new Response(`Upstream error: ${res.status}`, {
        status: res.status,
      });
    }

    const contentType = res.headers.get('content-type') ?? 'image/jpeg';

    return new Response(res.body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
      },
    });
  },
};
