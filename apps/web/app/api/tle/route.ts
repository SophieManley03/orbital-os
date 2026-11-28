export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const group = searchParams.get('group');
  if (!group) return new Response('missing group', { status: 400 });

  const url = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${encodeURIComponent(group)}&FORMAT=tle`;

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      headers: { 'User-Agent': 'orbital-os/1.0' },
      // AbortSignal.timeout available in Node 17.3+
      signal: AbortSignal.timeout(25_000),
    });
  } catch (err) {
    console.error('[TLE] fetch failed:', err);
    return new Response(`fetch error: ${String(err)}`, { status: 502 });
  }

  if (!upstream.ok) {
    console.error('[TLE] upstream status:', upstream.status);
    return new Response(`upstream ${upstream.status}`, { status: 502 });
  }

  const text = await upstream.text();

  // Sanity-check: a valid TLE file contains lines starting with "1 " and "2 "
  if (!text.includes('1 ') || !text.includes('2 ')) {
    console.error('[TLE] unexpected response body');
    return new Response('invalid TLE data', { status: 502 });
  }

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      // Let the browser/CDN cache for 1 h, serve stale for up to 2 h while revalidating
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
    },
  });
}
