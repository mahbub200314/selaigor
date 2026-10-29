import type { Request, Response } from "express";
import {
  getDeliveryAreas,
  updateDeliveryArea,
} from "../models/deliveryAreaModel";

export async function listDeliveryAreas(_req: Request, res: Response): Promise<void> {
  try {
    res.status(200).json({ success: true, data: await getDeliveryAreas() });
  } catch (error) {
    console.error("Failed to load delivery areas:", error);
    res.status(500).json({ success: false, message: "Could not load delivery areas." });
  }
}

export async function saveDeliveryArea(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const deliveryCharge = req.body?.deliveryCharge;
  const isAvailable = req.body?.isAvailable;

  if (
    !Number.isInteger(id) ||
    id < 1 ||
    (deliveryCharge !== null &&
      (typeof deliveryCharge !== "number" ||
        !Number.isFinite(deliveryCharge) ||
        deliveryCharge < 0 ||
        deliveryCharge > 100000)) ||
    typeof isAvailable !== "boolean" ||
    (isAvailable && deliveryCharge === null)
  ) {
    res.status(400).json({
      success: false,
      message: "Provide a valid delivery charge and availability status. An available area must have a charge.",
    });
    return;
  }

  try {
    if (!await updateDeliveryArea(id, deliveryCharge, isAvailable)) {
      res.status(404).json({ success: false, message: "Delivery area not found." });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Delivery area updated.",
      data: { id, deliveryCharge, isAvailable },
    });
  } catch (error) {
    console.error("Failed to update delivery area:", error);
    res.status(500).json({ success: false, message: "Could not update delivery area." });
  }
}
