// Base URL of the FastAPI backend, for server-side callers (server components,
// route handlers and server actions). NEXT_PUBLIC_ values are inlined at build
// time, so set it before building.
export const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";

// Base URL for calls made from the browser (client components).
//
// The browser never talks to the backend directly: it calls this same-origin
// path, and app/backend/[...path]/route.ts forwards the request, with the
// session cookie, to BACKEND_API_URL. That keeps the admin session working
// when the frontend and backend live on different domains, where the browser
// would not send the frontend's cookie to the backend.
export const BROWSER_BACKEND_URL = "/backend";
