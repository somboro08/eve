import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { sendTransactionalEmail, type MailRecipient } from "@/lib/mailer";

const CATEGORIES = new Set(["notification", "reminder", "marketing"]);

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function normalizeRecipients(input: unknown): MailRecipient[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const recipients: MailRecipient[] = [];

  for (const item of input) {
    const email =
      typeof item === "string"
        ? item.trim()
        : item && typeof item === "object" && typeof (item as any).email === "string"
          ? (item as any).email.trim()
          : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
    const key = email.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    recipients.push({
      email,
      name:
        item && typeof item === "object" && typeof (item as any).name === "string"
          ? (item as any).name
          : undefined,
    });
  }

  return recipients;
}

function buildHtml(content: string, links: string[], attachments: string[]) {
  const paragraphs = escapeHtml(content)
    .split(/\n{2,}/)
    .map((block) => `<p style="margin:0 0 16px;">${block.replace(/\n/g, "<br />")}</p>`)
    .join("");

  const linksBlock =
    links.length > 0
      ? `<div style="margin-top:24px;">
          <p style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:#6b7280;margin:0 0 8px;">Liens</p>
          <ul style="margin:0;padding-left:18px;color:#374151;">
            ${links
              .map(
                (link) =>
                  `<li style="margin-bottom:6px;"><a href="${escapeHtml(link)}" style="color:#4f46e5;">${escapeHtml(link)}</a></li>`
              )
              .join("")}
          </ul>
        </div>`
      : "";

  const attachmentsBlock =
    attachments.length > 0
      ? `<div style="margin-top:24px;">
          <p style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:#6b7280;margin:0 0 8px;">Pièces jointes</p>
          <ul style="margin:0;padding-left:18px;color:#374151;">
            ${attachments
              .map(
                (attachment) =>
                  `<li style="margin-bottom:6px;"><a href="${escapeHtml(attachment)}" style="color:#4f46e5;">${escapeHtml(
                    decodeURIComponent(attachment.split("/").pop() || attachment)
                  )}</a></li>`
              )
              .join("")}
          </ul>
        </div>`
      : "";

  return `<!DOCTYPE html>
    <html>
      <head><meta charset="utf-8" /></head>
      <body style="margin:0;background:#f9fafb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
        <div style="max-width:640px;margin:0 auto;padding:32px 16px;">
          <div style="background:#4f46e5;background-image:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:16px 16px 0 0;padding:28px 32px;">
            <p style="margin:0;color:#c7d2fe;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;">EventFlow Pro</p>
            <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;line-height:1.3;">${escapeHtml(
              "Votre événement"
            )}</h1>
          </div>
          <div style="background:#ffffff;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 16px 16px;padding:32px;">
            <div style="font-size:15px;line-height:1.7;color:#374151;">${paragraphs}</div>
            ${linksBlock}
            ${attachmentsBlock}
            <div style="margin-top:32px;padding-top:20px;border-top:1px solid #e5e7eb;">
              <p style="margin:0;font-size:13px;color:#9ca3af;">
                Cet email vous a été envoyé via EventFlow Pro.
              </p>
            </div>
          </div>
        </div>
      </body>
    </html>`;
}

async function canManageEvent(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: {
      id: true,
      name: true,
      organizerId: true,
      admins: { select: { id: true } },
    },
  });

  if (!event) return { event: null, allowed: false };
  const allowed =
    event.organizerId === userId || event.admins.some((admin) => admin.id === userId);
  return { event, allowed };
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const eventId = new URL(request.url).searchParams.get("eventId");
  if (!eventId) {
    return NextResponse.json({ message: "eventId est requis." }, { status: 400 });
  }

  try {
    const { event, allowed } = await canManageEvent(eventId, session.user.id);
    if (!event) {
      return NextResponse.json({ message: "Événement introuvable." }, { status: 404 });
    }
    if (!allowed) {
      return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    }

    const emails = await prisma.emailMessage.findMany({
      where: { eventId },
      orderBy: { sentAt: "desc" },
    });

    return NextResponse.json({ emails });
  } catch (error) {
    console.error("Error fetching emails:", error);
    return NextResponse.json(
      { message: "Impossible de charger l'historique des emails." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Corps de requête invalide." }, { status: 400 });
  }

  const eventId = typeof body.eventId === "string" ? body.eventId : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const draft = Boolean(body.draft);

  if (!eventId || !subject || !content) {
    return NextResponse.json(
      { message: "L'événement, le sujet et le contenu sont requis." },
      { status: 400 }
    );
  }

  const recipients = normalizeRecipients(body.recipients);
  if (!draft && recipients.length === 0) {
    return NextResponse.json(
      { message: "Sélectionnez au moins un destinataire valide." },
      { status: 400 }
    );
  }

  const links = Array.isArray(body.links)
    ? body.links.filter((link: unknown): link is string => typeof link === "string" && link.trim().length > 0)
    : [];
  const attachments = Array.isArray(body.attachments)
    ? body.attachments.filter(
        (attachment: unknown): attachment is string =>
          typeof attachment === "string" && attachment.trim().length > 0
      )
    : [];
  const category =
    typeof body.category === "string" && CATEGORIES.has(body.category)
      ? body.category
      : "notification";

  try {
    const { event, allowed } = await canManageEvent(eventId, session.user.id);
    if (!event) {
      return NextResponse.json({ message: "Événement introuvable." }, { status: 404 });
    }
    if (!allowed) {
      return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    }

    const sender = session.user.email || session.user.name || "EventFlow Pro";

    if (draft) {
      const email = await prisma.emailMessage.create({
        data: {
          eventId,
          organizerId: session.user.id,
          subject,
          content,
          sender,
          recipients: recipients.map((recipient) => recipient.email),
          attachments,
          links,
          category,
          status: "draft",
        },
      });
      return NextResponse.json({ email }, { status: 201 });
    }

    let status: "sent" | "failed" = "sent";
    let deliveryError: string | null = null;
    let provider: string | null = null;
    let delivered = 0;

    try {
      const result = await sendTransactionalEmail({
        to: recipients,
        subject,
        html: buildHtml(content, links, attachments),
        text: content,
        replyTo: session.user.email || undefined,
      });
      provider = result.provider;
      delivered = result.delivered;
    } catch (sendError: any) {
      status = "failed";
      deliveryError = sendError?.message || "Échec de l'envoi de l'email.";
    }

    const email = await prisma.emailMessage.create({
      data: {
        eventId,
        organizerId: session.user.id,
        subject,
        content,
        sender,
        recipients: recipients.map((recipient) => recipient.email),
        attachments,
        links,
        category,
        status,
        error: deliveryError,
      },
    });

    return NextResponse.json({
      email,
      delivery: {
        ok: status === "sent",
        provider,
        delivered,
        error: deliveryError,
      },
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { message: "Impossible d'envoyer l'email." },
      { status: 500 }
    );
  }
}
