import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function rejectsCrossSiteRequest(request: Request) {
  return request.headers.get("sec-fetch-site") === "cross-site";
}

export async function POST(request: Request) {
  if (rejectsCrossSiteRequest(request)) {
    return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  const rate = await checkRateLimit(request, "contact", {
    requests: 5,
    window: "10 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, message, company } = (payload ?? {}) as Record<string, unknown>;
  if (typeof company === "string" && company.trim()) {
    return Response.json({ message: "Message received. Thank you." }, { headers: rate.headers });
  }

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanMessage = typeof message === "string" ? message.trim() : "";

  if (!cleanName || cleanName.length > 80) {
    return Response.json({ error: "Enter a valid name." }, { status: 400 });
  }
  if (!emailPattern.test(cleanEmail) || cleanEmail.length > 160) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
    return Response.json({ error: "Your message must be between 10 and 2,000 characters." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    return Response.json(
      { error: "Contact delivery is not configured yet. Add the Resend variables from .env.example." },
      { status: 503 },
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: cleanEmail,
      subject: `MoodZone message from ${cleanName}`,
      text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`,
      tags: [{ name: "source", value: "moodzone-contact" }],
    }),
  });

  if (!response.ok) {
    return Response.json({ error: "Message delivery is temporarily unavailable." }, { status: 502 });
  }

  return Response.json(
    { message: "Message sent. Thank you for reaching out." },
    { headers: rate.headers },
  );
}
