import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const DEVELOPER_EMAIL = "2k24.csds1c.2411129@gmail.com";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(1).max(4000),
});

function toBase64Url(input: string): string {
  // btoa on unicode: encode as UTF-8 first
  const utf8 = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of utf8) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function buildRawEmail(opts: {
  to: string;
  replyTo: string;
  fromName: string;
  subject: string;
  bodyText: string;
}) {
  const headers = [
    `To: ${opts.to}`,
    `Reply-To: ${opts.fromName} <${opts.replyTo}>`,
    `Subject: ${opts.subject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
  ];
  return toBase64Url(headers.join("\r\n") + "\r\n\r\n" + opts.bodyText);
}

function makeReferenceId() {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `AW-${t}-${r}`;
}

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const emailServiceKey = process.env.EMAIL_SERVICE_API_KEY;
    const gmailKey = process.env.GOOGLE_MAIL_API_KEY;
    if (!emailServiceKey || !gmailKey) {
      throw new Error("Email service is not configured.");
    }

    const referenceId = makeReferenceId();
    const receivedAt = new Date().toISOString();
    const subject = `ApplyWise contact [${referenceId}] — ${data.name}`;
    const bodyText = [
      `New message from the ApplyWise contact form.`,
      ``,
      `Reference ID : ${referenceId}`,
      `Received at  : ${receivedAt}`,
      `Name         : ${data.name}`,
      `Email        : ${data.email}`,
      ``,
      `Message:`,
      data.message,
      ``,
      `— Reply directly to this email to respond to ${data.name}.`,
    ].join("\n");

    const raw = buildRawEmail({
      to: DEVELOPER_EMAIL,
      replyTo: data.email,
      fromName: data.name,
      subject,
      bodyText,
    });

    const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${emailServiceKey}`,
        "X-Connection-Api-Key": gmailKey,
      },
      body: JSON.stringify({ raw }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error(`Gmail send failed [${res.status}]: ${errorBody}`);
      throw new Error(`Could not send message (status ${res.status}). Please try again shortly.`);
    }

    return { ok: true as const, referenceId, receivedAt };
  });
