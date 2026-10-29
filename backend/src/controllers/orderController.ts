import type { Request, Response } from "express";
import {
  BKASH_ACCOUNT_TYPE,
  BKASH_PAYMENT_NUMBER,
  createOrder,
  getAdminOrders,
  getCustomerOrders,
  updateOrderStatus,
  type NewOrderItem,
} from "../models/orderModel";

const phonePattern = /^(?:\+?88)?01[3-9]\d{8}$/;
const transactionPattern = /^[A-Z0-9]{6,30}$/;

export function getPaymentInstructions(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: {
      provider: "bKash",
      accountType: BKASH_ACCOUNT_TYPE,
      number: BKASH_PAYMENT_NUMBER,
      paymentType: "Send Money",
    },
  });
}

export async function placeOrder(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    res.status(401).json({ success: false, message: "Please log in to place an order." });
    return;
  }

  const body = req.body ?? {};
  const phone =
    typeof body.phone === "string" ? body.phone.replace(/[\s-]/g, "") : "";
  const address =
    typeof body.address === "string" ? body.address.trim() : "";
  const delivery = body.delivery ?? {};
  const division =
    typeof delivery.division === "string" ? delivery.division.trim() : "";
  const district =
    typeof delivery.district === "string" ? delivery.district.trim() : "";
  const locality =
    typeof delivery.locality === "string" ? delivery.locality.trim() : "";
  const expectedDeliveryCharge = Number(delivery.expectedDeliveryCharge);
  const senderNumber =
    typeof body.senderNumber === "string"
      ? body.senderNumber.replace(/[\s-]/g, "")
      : "";
  const transactionId =
    typeof body.transactionId === "string"
      ? body.transactionId.trim().toUpperCase()
      : "";

  if (!phonePattern.test(phone)) {
    res.status(400).json({
      success: false,
      message: "Please provide a valid Bangladeshi contact number.",
    });
    return;
  }
  if (
    division.length < 2 || division.length > 100 ||
    district.length < 2 || district.length > 100 ||
    locality.length < 5 || locality.length > 1000 ||
    !Number.isFinite(expectedDeliveryCharge) || expectedDeliveryCharge < 0
  ) {
    res.status(400).json({
      success: false,
      message: "Select a valid division and district, and provide your road, village, or market address.",
    });
    return;
  }
  const fullAddress = `${division}, ${district}\n${locality}`;
  if (address && address !== fullAddress) {
    res.status(400).json({ success: false, message: "Delivery address does not match the selected area." });
    return;
  }
  if (!transactionPattern.test(transactionId)) {
    res.status(400).json({
      success: false,
      message: "Enter the bKash Transaction ID (6–30 letters or numbers).",
    });
    return;
  }
  if (!phonePattern.test(senderNumber)) {
    res.status(400).json({
      success: false,
      message: "Please provide the Bangladeshi bKash number you sent the payment from.",
    });
    return;
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
    res.status(400).json({
      success: false,
      message: "Your cart must contain between 1 and 50 items.",
    });
    return;
  }

  const items: NewOrderItem[] = [];
  for (const item of body.items) {
    const selection = item?.selection;
    if (
      !Number.isInteger(Number(item?.productId)) ||
      Number(item.productId) <= 0 ||
      !Number.isInteger(Number(item?.quantity)) ||
      Number(item.quantity) < 1 ||
      Number(item.quantity) > 50 ||
      !selection ||
      !["standard", "custom"].includes(selection.selectionType) ||
      selection.confirmed !== true ||
      (selection.unit !== undefined && !["in", "cm"].includes(selection.unit))
    ) {
      res.status(400).json({
        success: false,
        message: "One or more cart items have invalid size or quantity information.",
      });
      return;
    }

    const color = item.color;
    if (
      color != null &&
      (typeof color.name !== "string" ||
        color.name.length > 100 ||
        typeof color.code !== "string" ||
        color.code.length > 20)
    ) {
      res.status(400).json({
        success: false,
        message: "A selected product color is invalid.",
      });
      return;
    }
    if (
      selection.selectionType === "standard" &&
      (typeof selection.standardSize !== "string" ||
        selection.standardSize.length > 50)
    ) {
      res.status(400).json({
        success: false,
        message: "Select a valid standard size for every product.",
      });
      return;
    }
    if (
      selection.selectionType === "custom" &&
      (typeof selection.measurements !== "object" ||
        selection.measurements === null ||
        Array.isArray(selection.measurements))
    ) {
      res.status(400).json({
        success: false,
        message: "Custom measurements are required for this product.",
      });
      return;
    }

    items.push({
      productId: Number(item.productId),
      quantity: Number(item.quantity),
      color: color ?? null,
      selection,
    });
  }

  try {
    const order = await createOrder({
      userId: req.authUser.id,
      phone,
      address: fullAddress,
      division,
      district,
      locality,
      expectedDeliveryCharge,
      senderNumber,
      transactionId,
      items,
    });
    res.status(201).json({
      success: true,
      message: "Order submitted. Please wait for admin to verify your bKash payment.",
      data: order,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      res.status(409).json({
        success: false,
        message: "This bKash Transaction ID has already been used.",
      });
      return;
    }
    if (error instanceof Error && !("code" in error)) {
      res.status(422).json({ success: false, message: error.message });
      return;
    }
    console.error("Failed to place order:", error);
    res.status(500).json({
      success: false,
      message: "Could not place your order. Please try again.",
    });
  }
}

export async function getMyOrders(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    res.status(401).json({ success: false, message: "Authentication is required." });
    return;
  }
  try {
    const orders = await getCustomerOrders(req.authUser.id);
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error("Failed to load customer orders:", error);
    res.status(500).json({ success: false, message: "Could not load your orders." });
  }
}

export async function getOrdersForAdmin(_req: Request, res: Response): Promise<void> {
  try {
    const orders = await getAdminOrders();
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error("Failed to load admin orders:", error);
    res.status(500).json({ success: false, message: "Could not load orders." });
  }
}

export async function reviewOrder(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    res.status(401).json({ success: false, message: "Authentication is required." });
    return;
  }
  const orderId = Number(req.params.id);
  const status = req.body?.status;
  const note =
    typeof req.body?.note === "string" ? req.body.note.trim() : undefined;

  if (
    !Number.isInteger(orderId) ||
    orderId < 1 ||
    !["accepted", "rejected"].includes(status) ||
    (note !== undefined && note.length > 500)
  ) {
    res.status(400).json({ success: false, message: "Invalid order review request." });
    return;
  }
  if (status === "rejected" && !note) {
    res.status(400).json({
      success: false,
      message: "Add a note explaining why this payment/order was rejected.",
    });
    return;
  }

  try {
    const result = await updateOrderStatus(
      orderId,
      req.authUser.id,
      status,
      note,
    );
    if ("error" in result) {
      const statusCode = result.error === "ORDER_NOT_FOUND" ? 404 : 409;
      res.status(statusCode).json({
        success: false,
        code: result.error,
        message:
          result.error === "ORDER_NOT_FOUND"
            ? "Order not found."
            : "This order has already been reviewed.",
      });
      return;
    }
    res.status(200).json({ success: true, message: `Order ${status}.` });
  } catch (error) {
    console.error("Failed to review order:", error);
    res.status(500).json({ success: false, message: "Could not review this order." });
  }
}
