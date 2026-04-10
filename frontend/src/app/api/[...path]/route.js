export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const defaultBackendBase = "http://127.0.0.1:8000";
const rawBackendBase =
  process.env.INTERNAL_API_BASE_URL || defaultBackendBase;
const normalizedBackendBase = rawBackendBase.trim().replace(/\/+$/, "");
const backendBase =
  normalizedBackendBase.startsWith("http://") ||
  normalizedBackendBase.startsWith("https://")
    ? normalizedBackendBase
    : defaultBackendBase;

const hopByHopHeaders = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

const buildBackendUrl = (request) => {
  const incomingUrl = new URL(request.url);
  const incomingPath = incomingUrl.pathname;
  // Preserve trailing slash to keep Django happy with APPEND_SLASH.
  let subPath = incomingPath.replace(/^\/api\/?/, "");
  if (subPath && !subPath.endsWith("/")) {
    subPath += "/";
  }
  const target = new URL(`${backendBase}/api/${subPath}`);
  target.search = incomingUrl.search;
  return target.toString();
};

const proxy = async (request, context) => {
  const url = buildBackendUrl(request);
  const headers = new Headers(request.headers);

  hopByHopHeaders.forEach((name) => headers.delete(name));

  const method = request.method;
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  const upstream = await fetch(url, {
    method,
    headers,
    body,
    redirect: "manual",
  });

  const responseHeaders = new Headers(upstream.headers);
  hopByHopHeaders.forEach((name) => responseHeaders.delete(name));

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
};

export async function GET(request, context) {
  return proxy(request, context);
}

export async function POST(request, context) {
  return proxy(request, context);
}

export async function PUT(request, context) {
  return proxy(request, context);
}

export async function PATCH(request, context) {
  return proxy(request, context);
}

export async function DELETE(request, context) {
  return proxy(request, context);
}

export async function OPTIONS(request, context) {
  return proxy(request, context);
}
