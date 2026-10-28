import nodemailer from "nodemailer";
import {
  claimDailyNewsletterDigest,
  finishDailyNewsletterDigest,
  getPendingNewsletterSubscriberIds,
  queueActiveFlashSaleNotifications,
  skipExpiredFlashSaleNotifications,
  type NewsletterDigest,
} from "../models/newsletterModel";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD?.replace(/\s/g, ""),
  },
});

function getBackendPublicUrl(): string | null {
  const configuredUrl =
    process.env.BACKEND_PUBLIC_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    (process.env.NODE_ENV !== "production" ? "http://localhost:5000" : "");
  return configuredUrl ? configuredUrl.replace(/\/+$/, "") : null;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function getProductImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  const publicUrl = getBackendPublicUrl();
  return publicUrl
    ? `${publicUrl}/${imageUrl.replace(/^\/+/, "")}`
    : null;
}

function renderProductCard(
  product: NewsletterDigest["products"][number],
): string {
  const isFlashSale = product.eventType === "flash_sale";
  const imageUrl = getProductImageUrl(product.imageUrl);
  const productUrl = `${process.env.FRONTEND_URL?.replace(/\/$/, "")}/products/${encodeURIComponent(product.slug)}`;
  const title = escapeHtml(product.title);
  return `<td width="50%" valign="top" style="padding:8px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8e4e0;border-radius:12px;overflow:hidden">
      ${imageUrl ? `<tr><td><a href="${productUrl}"><img src="${escapeHtml(imageUrl)}" alt="${title}" width="100%" style="display:block;width:100%;height:auto;max-height:360px;object-fit:cover;border:0"></a></td></tr>` : ""}
      <tr><td style="padding:14px">
        <p style="margin:0 0 8px;color:#98745f;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">${isFlashSale ? "Flash Sale" : "New Arrival"}</p>
        <h3 style="margin:0 0 8px;color:#24211f;font-size:16px;line-height:1.4">${title}</h3>
        <p style="margin:0 0 14px;color:#24211f;font-size:14px">${isFlashSale && product.salePrice != null ? `<strong>৳${escapeHtml(String(product.salePrice))}</strong> <span style="color:#8c8580;text-decoration:line-through">৳${escapeHtml(String(product.price))}</span>` : `৳${escapeHtml(String(product.price))}`}</p>
        <a href="${productUrl}" style="display:inline-block;padding:10px 14px;background:#171714;color:#fff;text-decoration:none;font-size:12px;font-weight:bold;letter-spacing:1px">SHOP NOW</a>
      </td></tr>
    </table>
  </td>`;
}

function createDigestHtml(digest: NewsletterDigest): string {
  const cards = digest.products.map(renderProductCard);
  const rows = [];
  for (let index = 0; index < cards.length; index += 2) {
    rows.push(`<tr>${cards[index]}${cards[index + 1] ?? '<td width="50%"></td>'}</tr>`);
  }
  return `<div style="margin:0;background:#f7f5f2;padding:24px 12px;font-family:Arial,sans-serif;color:#24211f">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;margin:0 auto;background:#fff">
      <tr><td style="padding:28px 24px 12px;text-align:center">
        <p style="margin:0 0 10px;color:#98745f;font-size:11px;font-weight:bold;letter-spacing:2px">SELAIGOR DAILY EDIT</p>
        <h1 style="margin:0;font-size:25px;line-height:1.3">A little something for your style</h1>
        <p style="margin:10px 0 0;color:#716b66;font-size:14px">Today’s new arrivals and offers, picked for you.</p>
      </td></tr>
      <tr><td style="padding:12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.join("")}</table></td></tr>
      <tr><td style="padding:18px 24px 28px;text-align:center;color:#8c8580;font-size:11px">You’re receiving this because you subscribed to SELAIGOR updates.</td></tr>
    </table>
  </div>`;
}

async function sendDailyDigest(digest: NewsletterDigest): Promise<void> {
  const text = digest.products.map((product) => {
    const productUrl = `${process.env.FRONTEND_URL?.replace(/\/$/, "")}/products/${encodeURIComponent(product.slug)}`;
    const label = product.eventType === "flash_sale" ? "Flash Sale" : "New Arrival";
    return `${label}: ${product.title}${product.eventType === "flash_sale" && product.salePrice != null ? ` — ৳${product.salePrice}` : ` — ৳${product.price}`}\n${productUrl}`;
  }).join("\n\n");

  try {
    await transporter.sendMail({
      from: process.env.SMTP_EMAIL,
      to: digest.email,
      subject: "Your SELAIGOR daily edit: new arrivals & flash sales",
      text,
      html: createDigestHtml(digest),
    });
    await finishDailyNewsletterDigest(digest, true);
  } catch (error) {
    await finishDailyNewsletterDigest(digest, false);
    console.error(`Failed to send newsletter digest to ${digest.email}:`, error);
  }
}

export async function processNewsletterNotifications(): Promise<void> {
  await queueActiveFlashSaleNotifications();
  await skipExpiredFlashSaleNotifications();
  const subscriberIds = await getPendingNewsletterSubscriberIds();
  for (const subscriberId of subscriberIds) {
    const digest = await claimDailyNewsletterDigest(subscriberId);
    if (digest) await sendDailyDigest(digest);
  }
}

export function startNewsletterNotificationWorker(): void {
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_APP_PASSWORD || !process.env.FRONTEND_URL) {
    console.error("Newsletter email notifications are disabled: SMTP_EMAIL, SMTP_APP_PASSWORD, and FRONTEND_URL are required.");
    return;
  }
  if (!getBackendPublicUrl()) {
    console.error("Newsletter images need BACKEND_PUBLIC_URL or the hosting platform's RENDER_EXTERNAL_URL.");
  }

  let processing = false;
  const run = async () => {
    if (processing) return;
    processing = true;
    try {
      await processNewsletterNotifications();
    } catch (error) {
      console.error("Failed to process newsletter notifications:", error);
    } finally {
      processing = false;
    }
  };

  void run();
  setInterval(() => void run(), 60_000);
}
