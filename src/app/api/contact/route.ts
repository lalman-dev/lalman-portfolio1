import { NextResponse } from "next/server";
import { CONTACT_LIMITS, validateContact } from "@/lib/contact";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

// Best effort only: serverless instances do not share memory.
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }

  const raw: unknown = await req.json().catch(() => null);
  if (typeof raw !== "object" || raw === null) {
    return NextResponse.json({ error: "bad-request" }, { status: 400 });
  }
  const body = raw as Record<string, unknown>;

  // Honeypot: real visitors never fill this. Pretend success.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const input = {
    name: text(body.name, CONTACT_LIMITS.name + 1),
    email: text(body.email, CONTACT_LIMITS.email + 1),
    message: text(body.message, CONTACT_LIMITS.message + 1),
  };
  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  const missing = [
    ["EMAILJS_SERVICE_ID", serviceId],
    ["EMAILJS_TEMPLATE_ID", templateId],
    ["EMAILJS_PUBLIC_KEY", publicKey],
    ["EMAILJS_PRIVATE_KEY", privateKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error(
      "Contact form: missing environment variables:",
      missing.join(", "),
    );
    return NextResponse.json({ error: "not-configured" }, { status: 503 });
  }

  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: privateKey,
      template_params: {
        from_name: input.name.replace(/[\r\n]+/g, " "),
        from_email: input.email,
        message: input.message,
      },
    }),
  });

  if (!res.ok) {
    console.error(
      "Contact form: EmailJS responded",
      res.status,
      await res.text(),
    );
    return NextResponse.json({ error: "send-failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
