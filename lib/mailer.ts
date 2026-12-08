import nodemailer from "nodemailer";

export interface MailRecipient {
  email: string;
  name?: string;
}

export interface SendMailOptions {
  to: MailRecipient[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendMailResult {
  provider: "resend" | "mailersend" | "smtp";
  messageId?: string;
  delivered: number;
}

const MAILERSEND_ENDPOINT = "https://api.mailersend.com/v1/email";
const RESEND_BATCH_ENDPOINT = "https://api.resend.com/emails/batch";
const MAX_BATCH = 50;

export function getEmailProvider(): "resend" | "mailersend" | "smtp" | null {
  if (process.env.RESEND_API_KEY?.trim()) return "resend";
  if (process.env.MAILERSEND_API_KEY?.trim()) return "mailersend";
  if (process.env.EMAIL_HOST?.trim() && process.env.EMAIL_USER?.trim()) return "smtp";
  return null;
}

async function sendWithResend(options: SendMailOptions): Promise<SendMailResult> {
  const apiKey = process.env.RESEND_API_KEY!.trim();
  const from = getFromAddress();
  let delivered = 0;
  let lastMessageId: string | undefined;

  for (const batch of chunk(options.to, MAX_BATCH)) {
    const response = await fetch(RESEND_BATCH_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(batch.map((recipient) => ({
        from: `${from.name} <${from.email}>`,
        to: [recipient.email],
        subject: options.subject,
        html: options.html,
        text: options.text,
        reply_to: options.replyTo,
      }))),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      const hint = response.status === 401 || response.status === 403
        ? " — clé API invalide ou non autorisée, vérifiez RESEND_API_KEY."
        : response.status === 422
          ? " — expéditeur ou domaine non vérifié, vérifiez EMAIL_FROM."
          : "";
      throw new Error(`Resend a refusé l'envoi (${response.status})${hint}${detail ? `: ${detail.slice(0, 300)}` : ""}`);
    }

    const result = await response.json() as { data?: Array<{ id?: string }> };
    delivered += batch.length;
    lastMessageId = result.data?.at(-1)?.id || lastMessageId;
  }

  return { provider: "resend", messageId: lastMessageId, delivered };
}

function getFromAddress() {
  return {
    email:
      process.env.EMAIL_FROM?.trim() ||
      process.env.MAILERSEND_FROM?.trim() ||
      "noreply@eventflow.pro",
    name: process.env.EMAIL_FROM_NAME?.trim() || "EventFlow Pro",
  };
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function sendWithMailerSend(options: SendMailOptions): Promise<SendMailResult> {
  const apiKey = process.env.MAILERSEND_API_KEY!.trim();
  const from = getFromAddress();
  let delivered = 0;
  let lastMessageId: string | undefined;

  for (const batch of chunk(options.to, MAX_BATCH)) {
    const response = await fetch(MAILERSEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify({
        from,
        to: batch.map((recipient) => ({
          email: recipient.email,
          name: recipient.name || recipient.email,
        })),
        reply_to: options.replyTo ? { email: options.replyTo } : undefined,
        subject: options.subject,
        html: options.html,
        text: options.text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      const hint =
        response.status === 401 || response.status === 403
          ? " — clé API invalide ou non autorisée, vérifiez MAILERSEND_API_KEY."
          : response.status === 422
            ? " — expéditeur ou domaine non vérifié, vérifiez EMAIL_FROM."
            : "";
      throw new Error(
        `MailerSend a refusé l'envoi (${response.status})${hint}${detail ? `: ${detail.slice(0, 300)}` : ""}`
      );
    }

    delivered += batch.length;
    lastMessageId = response.headers.get("x-message-id") || lastMessageId;
  }

  return { provider: "mailersend", messageId: lastMessageId, delivered };
}

async function sendWithSmtp(options: SendMailOptions): Promise<SendMailResult> {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || "587", 10),
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const from = getFromAddress();
  const info = await transporter.sendMail({
    from: `"${from.name}" <${from.email}>`,
    to: options.to.map((recipient) => recipient.email).join(", "),
    subject: options.subject,
    html: options.html,
    text: options.text,
    replyTo: options.replyTo,
  });

  return {
    provider: "smtp",
    messageId: info?.messageId,
    delivered: options.to.length,
  };
}

export async function sendTransactionalEmail(options: SendMailOptions): Promise<SendMailResult> {
  const provider = getEmailProvider();

  if (!provider) {
    throw new Error(
      "Aucun fournisseur d'email configuré. Renseignez MAILERSEND_API_KEY ou EMAIL_HOST/EMAIL_USER/EMAIL_PASSWORD."
    );
  }

  if (options.to.length === 0) {
    throw new Error("Aucun destinataire fourni.");
  }

  if (provider === "resend") return sendWithResend(options);
  if (provider === "mailersend") return sendWithMailerSend(options);
  return sendWithSmtp(options);
}
