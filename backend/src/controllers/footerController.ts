import type { Request, Response } from "express";
import {
  getFooterContent,
  updateFooterContent,
  type FooterContent,
  type FooterLink,
} from "../models/footerModel";

const MAX_LINKS_PER_GROUP = 20;

function normalizeLink(value: unknown, allowExternal: boolean): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  const href = value.trim();

  if (/^\/(?!\/)[^\s]*$/.test(href)) return allowExternal ? null : href;
  if (!allowExternal || !href || /^\s|[\s]/.test(href)) return null;

  const secureHref = href.replace(/^http:\/\//i, "https://");
  const candidate = /^https?:\/\//i.test(secureHref)
    ? secureHref
    : `https://${secureHref}`;

  try {
    const url = new URL(candidate);
    if (
      url.protocol !== "https:" ||
      !url.hostname.includes(".") ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function parseLinks(value: unknown, allowExternal: boolean): FooterLink[] | null {
  if (!Array.isArray(value) || value.length > MAX_LINKS_PER_GROUP) return null;
  const links: FooterLink[] = [];
  for (const item of value) {
    const href =
      item && typeof item === "object"
        ? normalizeLink(item.href, allowExternal)
        : null;
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.label !== "string" ||
      item.label.trim().length < 1 ||
      item.label.trim().length > 100 ||
      !href
    ) {
      return null;
    }
    links.push({ label: item.label.trim(), href });
  }
  return links;
}

function parseFooterContent(value: unknown): FooterContent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const socialLinks = parseLinks(body.socialLinks, true);
  if (
    !socialLinks ||
    typeof body.copyrightText !== "string" ||
    body.copyrightText.trim().length < 1 ||
    body.copyrightText.trim().length > 255
  ) return null;

  return {
    socialLinks,
    copyrightText: body.copyrightText.trim(),
  };
}

export async function getFooter(_req: Request, res: Response): Promise<void> {
  try {
    res.status(200).json({ success: true, data: await getFooterContent() });
  } catch (error) {
    console.error("Failed to fetch footer content:", error);
    res.status(500).json({ success: false, message: "Failed to fetch footer content." });
  }
}

export async function saveFooter(req: Request, res: Response): Promise<void> {
  const content = parseFooterContent(req.body);
  if (!content) {
    res.status(400).json({
      success: false,
      message: "Provide valid social links and copyright text.",
    });
    return;
  }

  try {
    const updated = await updateFooterContent(content);
    res.status(200).json({
      success: true,
      message: "Footer content updated.",
      data: updated,
    });
  } catch (error) {
    console.error("Failed to save footer content:", error);
    res.status(500).json({ success: false, message: "Failed to save footer content." });
  }
}
