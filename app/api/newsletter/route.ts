import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  const rate = await checkRateLimit(request, "newsletter", {
    requests: 5,
    window: "1 h",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof (payload as { email?: unknown })?.email === "string"
    ? (payload as { email: string }).email.trim().toLowerCase()
    : "";
  if (!emailPattern.test(email) || email.length > 160) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Newsletter signup is not configured yet. Add RESEND_API_KEY from .env.example." },
      { status: 503 },
    );
  }

  const segmentId = process.env.RESEND_SEGMENT_ID;
  const response = await fetch("https://api.resend.com/contacts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      unsubscribed: false,
    }),
  });

  if (!response.ok && response.status !== 409) {
    return Response.json({ error: "Newsletter signup is temporarily unavailable." }, { status: 502 });
  }

  if (segmentId) {
    const segmentResponse = await fetch(
      `https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      },
    );
    if (!segmentResponse.ok && segmentResponse.status !== 409) {
      return Response.json(
        { error: "Your contact was saved, but the newsletter segment could not be updated." },
        { status: 502 },
      );
    }
  }

  return Response.json(
    { message: "You’re on the MoodZone list." },
    { headers: rate.headers },
  );
}
