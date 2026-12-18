const websiteId = "566505a2-0db4-4dc0-9f96-84a6f3442990";
const site = "https://leenmustafa.netlify.app";
const githubPages = "https://leenmustafa02.github.io";

export default async function relayAnalytics(request, context) {
  const origin = request.headers.get("origin");
  if (origin !== site && origin !== githubPages) {
    return new Response(null, { status: 403 });
  }

  const headers = {
    "access-control-allow-origin": origin,
    "cache-control": "no-store",
    vary: "origin",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...headers,
        "access-control-allow-methods": "POST",
        "access-control-allow-headers": "content-type, x-umami-website-id, x-umami-hostname, x-umami-cache",
      },
    });
  }

  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { ...headers, allow: "POST, OPTIONS" } });
  }

  if (request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") {
    return Response.json({ disabled: true }, { headers });
  }

  let event;
  let page;
  try {
    event = await request.json();
    page = new URL(event.payload.url);
  } catch {
    return new Response(null, { status: 400, headers });
  }

  const githubPortfolio = page.pathname === "/portfolio" || page.pathname.startsWith("/portfolio/");
  if (
    event.type !== "event" || event.payload.website !== websiteId
    || page.origin !== origin || event.payload.hostname !== page.hostname
    || (origin === githubPages && !githubPortfolio)
  ) {
    return new Response(null, { status: 400, headers });
  }

  const upstreamHeaders = new Headers({
    "content-type": "application/json",
    "user-agent": request.headers.get("user-agent") || "",
    "x-umami-website-id": websiteId,
    "x-umami-hostname": page.hostname,
  });
  const cache = request.headers.get("x-umami-cache");
  if (cache) upstreamHeaders.set("x-umami-cache", cache);

  // Umami uses the visitor IP for session identity and approximate location.
  const upstream = await fetch("https://cloud.umami.is/api/send", {
    method: "POST",
    headers: upstreamHeaders,
    body: JSON.stringify({
      type: event.type,
      payload: {
        ...event.payload,
        ip: context.ip,
        userAgent: upstreamHeaders.get("user-agent"),
      },
    }),
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      ...headers,
      "content-type": upstream.headers.get("content-type") || "application/json",
    },
  });
}

export const config = { path: "/analytics/api/send" };
