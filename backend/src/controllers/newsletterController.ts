import type { Request, Response } from "express";
import {
  deleteNewsletterSubscriber,
  getNewsletterSubscribers,
  subscribeNewsletter,
} from "../models/newsletterModel";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeToNewsletter(
  req: Request,
  res: Response,
): Promise<void> {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";

  if (email.length > 255 || !emailRegex.test(email)) {
    res.status(400).json({ success: false, message: "Please enter a valid email address." });
    return;
  }

  try {
    await subscribeNewsletter(email);
    res.status(200).json({
      success: true,
      message: "You are subscribed to new arrival and flash sale emails.",
    });
  } catch (error) {
    console.error("Failed to save newsletter subscription:", error);
    res.status(500).json({
      success: false,
      message: "We could not save your subscription. Please try again.",
    });
  }
}

export async function listNewsletterSubscribers(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const subscribers = await getNewsletterSubscribers();
    res.status(200).json({ success: true, data: subscribers });
  } catch (error) {
    console.error("Failed to load newsletter subscribers:", error);
    res.status(500).json({ success: false, message: "Could not load newsletter subscribers." });
  }
}

export async function removeNewsletterSubscriber(
  req: Request,
  res: Response,
): Promise<void> {
  const subscriberId = Number(req.params.id);
  if (!Number.isInteger(subscriberId) || subscriberId < 1) {
    res.status(400).json({ success: false, message: "Invalid subscriber ID." });
    return;
  }

  try {
    if (!await deleteNewsletterSubscriber(subscriberId)) {
      res.status(404).json({ success: false, message: "Subscriber not found." });
      return;
    }
    res.status(200).json({ success: true, message: "Subscriber removed." });
  } catch (error) {
    console.error("Failed to remove newsletter subscriber:", error);
    res.status(500).json({ success: false, message: "Could not remove subscriber." });
  }
}
