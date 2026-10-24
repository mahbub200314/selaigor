import type { Request, Response } from "express";
import {
  changeUserRole,
  deleteUserByAdmin,
  getUsersForAdmin,
  type ManagedRole,
} from "../models/adminUserModel";

function getId(value: string | string[]): number | null {
  if (Array.isArray(value)) return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function getUsers(req: Request, res: Response): Promise<void> {
  try {
    const users = await getUsersForAdmin();
    res.status(200).json({
      success: true,
      data: users.map(({ total_spent, ...user }) => ({
        ...user,
        orderCount: user.order_count,
        totalSpent: Number(total_spent),
      })),
    });
  } catch (error) {
    console.error("Failed to load users for admin:", error);
    res.status(500).json({ success: false, message: "Could not load users." });
  }
}

export async function updateUserRole(req: Request, res: Response): Promise<void> {
  const userId = getId(req.params.id);
  const role = req.body?.role;
  if (!userId || !["customer", "manager"].includes(role)) {
    res.status(400).json({ success: false, message: "Role must be customer or manager." });
    return;
  }
  if (userId === req.authUser?.id) {
    res.status(400).json({ success: false, message: "You cannot change your own role." });
    return;
  }
  try {
    const updated = await changeUserRole(userId, role as ManagedRole);
    if (!updated) {
      res.status(404).json({ success: false, message: "User not found or protected admin account." });
      return;
    }
    res.status(200).json({ success: true, message: "User role updated." });
  } catch (error) {
    console.error("Failed to update user role:", error);
    res.status(500).json({ success: false, message: "Could not update user role." });
  }
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  const userId = getId(req.params.id);
  if (!userId) {
    res.status(400).json({ success: false, message: "Invalid user ID." });
    return;
  }
  if (userId === req.authUser?.id) {
    res.status(400).json({ success: false, message: "You cannot delete your own account." });
    return;
  }
  try {
    const deleted = await deleteUserByAdmin(userId);
    if (!deleted) {
      res.status(409).json({
        success: false,
        message: "User could not be deleted. Admin accounts and users with existing orders are protected.",
      });
      return;
    }
    res.status(200).json({ success: true, message: "User deleted." });
  } catch (error) {
    console.error("Failed to delete user:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error.code === "ER_ROW_IS_REFERENCED" || error.code === "ER_ROW_IS_REFERENCED_2")
    ) {
      res.status(409).json({
        success: false,
        message: "This user has existing orders and cannot be deleted.",
      });
      return;
    }
    res.status(500).json({ success: false, message: "Could not delete user." });
  }
}
