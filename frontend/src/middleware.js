import { NextResponse } from 'next/server';

export function middleware(request) {
  const url = request.nextUrl.clone();
  const host = request.headers.get('host') || '';

  // Skip static files, favicon, API, and Next.js internal calls
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/favicon.ico') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const hostname = host.split(':')[0];
  const parts = hostname.split('.');

  // Rewrite subdomain to /r/[subdomain]
  if (parts.length > 1) {
    const subdomain = parts[0];
    const excluded = ['www', 'localhost', 'api', 'qrcafe', 'admin', '127'];
    if (!excluded.includes(subdomain.toLowerCase())) {
      if (!url.pathname.startsWith('/r/')) {
        url.pathname = `/r/${subdomain}${url.pathname}`;
        return NextResponse.rewrite(url);
      }
    }
  }

  return NextResponse.next();
}
