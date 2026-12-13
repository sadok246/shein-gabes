import "server-only";
import { prisma } from "@/lib/prisma";
import { sendEmail, isEmailConfigured } from "@/lib/mail";
import { getStoreSettings } from "@/lib/settings";

export async function createInAppNotification(input: {
  type: string;
  title: string;
  message: string;
  orderId?: string | null;
  userId?: string | null;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        type: input.type,
        title: input.title,
        message: input.message,
        channel: "IN_APP",
        status: "SENT",
        orderId: input.orderId ?? null,
        userId: input.userId ?? null,
      },
    });
  } catch (error) {
    console.error("Failed to create in-app notification", error);
  }
}

async function recordEmail(input: {
  type: string;
  title: string;
  message: string;
  to: string | null;
  subject: string;
  html: string;
  orderId?: string | null;
}): Promise<void> {
  const settings = await getStoreSettings();
  const configured = isEmailConfigured();
  const recipient = input.to || settings.store.email;
  if (!recipient) {
    await prisma.notification.create({
      data: {
        type: input.type,
        title: input.title,
        message: input.message,
        channel: "EMAIL",
        status: "SKIPPED",
        error: "No recipient email address",
        orderId: input.orderId ?? null,
      },
    });
    return;
  }
  const result = configured
    ? await sendEmail({ to: recipient, subject: input.subject, html: input.html })
    : { sent: false, skipped: true, error: "Email provider not configured" };

  await prisma.notification.create({
    data: {
      type: input.type,
      title: input.title,
      message: input.message,
      channel: "EMAIL",
      status: result.sent ? "SENT" : result.skipped ? "SKIPPED" : "FAILED",
      error: result.error?.slice(0, 500),
      orderId: input.orderId ?? null,
    },
  });
}

export async function notifyNewOrder(input: {
  orderId: string;
  orderNumber: string;
  customerName: string;
  total: string;
  phone: string;
  email?: string | null;
}): Promise<void> {
  const title = `Nouvelle commande ${input.orderNumber}`;
  const message = `${input.customerName} — ${input.phone} — ${input.total}`;
  await createInAppNotification({
    type: "ORDER_CREATED",
    title,
    message,
    orderId: input.orderId,
  });
  await recordEmail({
    type: "ORDER_CREATED",
    title,
    message,
    to: null,
    subject: `Nouvelle commande ${input.orderNumber}`,
    html: `<p>Une nouvelle commande a été enregistrée.</p><p><strong>${input.orderNumber}</strong><br/>${input.customerName}<br/>${input.phone}<br/>Total : ${input.total}</p>`,
    orderId: input.orderId,
  });
  if (input.email) {
    await recordEmail({
      type: "CUSTOMER_CONFIRMATION",
      title: `Confirmation de commande ${input.orderNumber}`,
      message: "Accusé de réception envoyé au client.",
      to: input.email,
      subject: `Votre commande ${input.orderNumber} — Gabes Fashion`,
      html: `<p>Bonjour ${input.customerName},</p><p>Nous avons bien reçu votre commande <strong>${input.orderNumber}</strong> (${input.total}).</p><p>Notre équipe vous contactera pour la confirmer.</p>`,
      orderId: input.orderId,
    });
  }
}

export async function notifyOrderStatus(input: {
  orderId: string;
  orderNumber: string;
  statusLabel: string;
  email?: string | null;
  customerName: string;
  note?: string | null;
}): Promise<void> {
  const title = `Commande ${input.orderNumber} — ${input.statusLabel}`;
  const message = input.note
    ? `Statut mis à jour : ${input.statusLabel}. ${input.note}`
    : `Statut mis à jour : ${input.statusLabel}.`;
  await createInAppNotification({
    type: "ORDER_STATUS",
    title,
    message,
    orderId: input.orderId,
  });
  if (input.email) {
    await recordEmail({
      type: "ORDER_STATUS",
      title,
      message,
      to: input.email,
      subject: `${input.orderNumber} — ${input.statusLabel}`,
      html: `<p>Bonjour ${input.customerName},</p><p>Le statut de votre commande <strong>${input.orderNumber}</strong> est désormais : <strong>${input.statusLabel}</strong>.</p>${input.note ? `<p>${input.note}</p>` : ""}`,
      orderId: input.orderId,
    });
  }
}

export async function notifyContactMessage(input: {
  name: string;
  email?: string | null;
  phone?: string | null;
  subject: string;
  message: string;
}): Promise<void> {
  const title = `Message de contact : ${input.subject}`;
  const message = `${input.name}${input.phone ? ` — ${input.phone}` : ""}${input.email ? ` — ${input.email}` : ""}`;
  await createInAppNotification({ type: "CONTACT_MESSAGE", title, message });
  await recordEmail({
    type: "CONTACT_MESSAGE",
    title,
    message,
    to: null,
    subject: title,
    html: `<p><strong>${input.name}</strong>${input.email ? ` &lt;${input.email}&gt;` : ""}${input.phone ? ` — ${input.phone}` : ""}</p><p>${input.message.replace(/\n/g, "<br/>")}</p>`,
  });
}
