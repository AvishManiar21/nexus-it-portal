import { NextRequest, NextResponse } from "next/server";
import { BACKEND_API_URL } from "@/lib/backend";
import { forwardedForHeaders } from "@/app/lib/forwardedFor";

// Same-origin proxy for browser calls to the FastAPI backend.
//
// Client components call /backend/<path> instead of the backend's own domain.
// This handler forwards the request, including the session cookie, so admin
// requests stay authenticated even when the frontend and backend are deployed
// on different domains (for example two *.onrender.com services, which browsers
// treat as different sites and so would not share the cookie).

export const dynamic = "force-dynamic";

// Request headers worth passing on; everything else (host, connection, etc.)
// is set by fetch for the backend request.
const FORWARDED_REQUEST_HEADERS = ["content-type", "accept", "cookie", "authorization"];

// Response headers that must not be copied back: fetch has already decoded
// the body, so the original encoding and length no longer apply.
const DROPPED_RESPONSE_HEADERS = ["content-encoding", "content-length", "transfer-encoding", "connection"];

async function forward(request: NextRequest, path: string[]): Promise<NextResponse> {
  const headers: Record<string, string> = {};
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers[name] = value;
  }
  Object.assign(headers, forwardedForHeaders(request.headers));

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const send = (url: string) =>
    fetch(url, {
      method: request.method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store",
    });

  const target = `${BACKEND_API_URL}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  let res = await send(target);

  // Next.js strips a trailing slash before routing here, while FastAPI routes
  // such as /leads/ answer the slash-less form with a redirect. Retry once with
  // the slash, keeping the method, body and cookie, rather than following the
  // redirect (which may point at an http:// URL behind a TLS proxy).
  if ([301, 302, 307, 308].includes(res.status)) {
    const slashed = `${BACKEND_API_URL}/${path.map(encodeURIComponent).join("/")}/${request.nextUrl.search}`;
    res = await send(slashed);
  }

  const responseHeaders = new Headers();
  res.headers.forEach((value, name) => {
    if (!DROPPED_RESPONSE_HEADERS.includes(name.toLowerCase())) {
      responseHeaders.set(name, value);
    }
  });

  return new NextResponse(res.status === 204 ? null : await res.arrayBuffer(), {
    status: res.status,
    headers: responseHeaders,
  });
}

type Context = { params: Promise<{ path: string[] }> };

async function handler(request: NextRequest, context: Context) {
  const { path } = await context.params;
  try {
    return await forward(request, path);
  } catch (error) {
    console.error("Backend proxy error:", error);
    return NextResponse.json({ detail: "Backend unavailable" }, { status: 502 });
  }
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
