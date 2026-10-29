import type { Request, Response } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import {
  getAdminById,
  getAllSiteSettings,
  getManagers,
  setSiteSetting,
  updateOrCreateManager,
} from "../models/settingsModel";

const AVAILABLE_PERMISSIONS = [
  {
    id: "dashboard",
    name: "Dashboard & Analytics",
    description: "View sales overview, total revenue, and live order count statistics.",
    category: "Store Overview",
    managerAllowed: true,
  },
  {
    id: "orders",
    name: "Orders & bKash Payments",
    description: "Inspect customer orders, verify bKash transaction IDs, and accept or reject payments.",
    category: "Store Operations",
    managerAllowed: true,
  },
  {
    id: "products",
    name: "Product Catalog Management",
    description: "Add, edit, and delete products, manage prices, stock, colors, sizing, and photos.",
    category: "Store Operations",
    managerAllowed: true,
  },
  {
    id: "categories",
    name: "Categories & Sub-Categories",
    description: "Create new main categories and sub-categories dynamically during product entry.",
    category: "Store Operations",
    managerAllowed: true,
  },
  {
    id: "size_guide",
    name: "Size Guide & Measurement Profiles",
    description: "Configure measurement profiles and standard size charts for apparel.",
    category: "Store Operations",
    managerAllowed: true,
  },
  {
    id: "delivery_areas",
    name: "Delivery Areas & Charges",
    description: "Set district delivery charges and mark areas where delivery is unavailable.",
    category: "Store Operations",
    managerAllowed: true,
  },
  {
    id: "users",
    name: "User Account Management",
    description: "Promote customers to manager, demote managers, or delete eligible user accounts.",
    category: "Security & Administration",
    managerAllowed: false,
    adminOnly: true,
  },
  {
    id: "hero",
    name: "Hero Section Banners",
    description: "Update homepage hero carousel slides, banner images, and call-to-action buttons.",
    category: "Security & Administration",
    managerAllowed: false,
    adminOnly: true,
  },
  {
    id: "how_it_works",
    name: "How It Works Page",
    description: "Edit customer guides, instructions, and order workflow explanations.",
    category: "Security & Administration",
    managerAllowed: false,
    adminOnly: true,
  },
  {
    id: "footer",
    name: "Footer & Legal Information",
    description: "Modify footer navigation groups, social media links, and copyright notices.",
    category: "Security & Administration",
    managerAllowed: false,
    adminOnly: true,
  },
  {
    id: "branding",
    name: "Logo & Brand Identity",
    description: "Upload and update the primary website logo and storefront branding.",
    category: "Security & Administration",
    managerAllowed: false,
    adminOnly: true,
  },
  {
    id: "credentials",
    name: "Manager Account & Credentials",
    description: "Inspect manager login details, replace manager email, and set new passwords.",
    category: "Security & Administration",
    managerAllowed: false,
    adminOnly: true,
  },
];

export async function getAdminProfileData(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const adminId = req.authUser?.id;
    if (!adminId) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const [admin, managers, settings] = await Promise.all([
      getAdminById(adminId),
      getManagers(),
      getAllSiteSettings(),
    ]);

    let grantedPermissions: string[] = [
      "dashboard",
      "orders",
      "products",
      "categories",
      "size_guide",
      "delivery_areas",
    ];

    try {
      if (settings.manager_permissions) {
        const parsed = JSON.parse(settings.manager_permissions);
        if (Array.isArray(parsed)) {
          grantedPermissions = parsed;
        }
      }
    } catch {
      // Use defaults if parse fails
    }

    res.status(200).json({
      success: true,
      data: {
        admin: admin || {
          id: adminId,
          name: "Admin User",
          email: "",
          role: "admin",
        },
        managers: managers.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          phone: m.phone,
          plainPassword: m.plain_password || null,
          role: m.role,
          profileImage: m.profile_image,
          createdAt: m.created_at,
          updatedAt: m.updated_at,
        })),
        managerPermissions: grantedPermissions,
        availablePermissions: AVAILABLE_PERMISSIONS,
        settings: {
          logoUrl: settings.logo_url || "/selaigor1.png",
          siteName: settings.site_name || "Selaigor",
        },
      },
    });
  } catch (error) {
    console.error("Failed to load admin profile data:", error);
    res.status(500).json({
      success: false,
      message: "Could not retrieve admin profile details.",
    });
  }
}

export async function updateManagerCredentials(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { managerId, email, password, name, phone } = req.body || {};

    if (!email || typeof email !== "string" || !email.includes("@")) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid manager email address.",
      });
      return;
    }

    if (password && (typeof password !== "string" || password.length < 6)) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
      return;
    }

    const updated = await updateOrCreateManager({
      managerId: managerId ? Number(managerId) : undefined,
      email: email.trim().toLowerCase(),
      password: password ? String(password).trim() : undefined,
      name: typeof name === "string" ? name.trim() : undefined,
      phone: typeof phone === "string" ? phone.trim() : undefined,
    });

    res.status(200).json({
      success: true,
      message: "Manager credentials updated successfully.",
      data: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        plainPassword: updated.plain_password,
        role: updated.role,
        updatedAt: updated.updated_at,
      },
    });
  } catch (error: unknown) {
    console.error("Failed to update manager credentials:", error);
    const err = error as { code?: string; message?: string };
    if (err.code === "ER_DUP_ENTRY") {
      res.status(409).json({
        success: false,
        message: "This email or phone is already used by another account.",
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: "Could not update manager credentials.",
    });
  }
}

export async function updateManagerPermissions(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { permissions } = req.body || {};
    if (!Array.isArray(permissions)) {
      res.status(400).json({
        success: false,
        message: "Permissions must be an array of permission IDs.",
      });
      return;
    }

    await setSiteSetting("manager_permissions", JSON.stringify(permissions));

    res.status(200).json({
      success: true,
      message: "Manager permissions updated successfully.",
      data: permissions,
    });
  } catch (error) {
    console.error("Failed to update manager permissions:", error);
    res.status(500).json({
      success: false,
      message: "Could not update manager permissions.",
    });
  }
}

export async function uploadWebsiteLogo(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({
        success: false,
        message: "Please choose an image file (PNG, JPG, WebP, or SVG).",
      });
      return;
    }

    const relativeUrl = `/uploads/branding/${file.filename}`;

    // Update logo in site_settings
    await setSiteSetting("logo_url", relativeUrl);

    // Overwrite public files across backend, frontend, and admin-panel
    const targets = [
      path.join(__dirname, "../../public/selaigor1.png"),
      path.join(__dirname, "../../public/selaigor.png"),
      path.join(__dirname, "../../../frontend/public/selaigor.png"),
      path.join(__dirname, "../../../frontend/public/selaigor1.png"),
      path.join(__dirname, "../../../admin-panel/public/selaigor1.png"),
    ];

    for (const target of targets) {
      try {
        await fs.copyFile(file.path, target);
      } catch (copyErr) {
        console.warn(`Could not sync new logo to ${target}:`, copyErr);
      }
    }

    res.status(200).json({
      success: true,
      message: "Website logo updated successfully.",
      data: {
        logoUrl: relativeUrl,
      },
    });
  } catch (error) {
    console.error("Failed to upload website logo:", error);
    res.status(500).json({
      success: false,
      message: "Could not save website logo.",
    });
  }
}

export async function getPublicSettings(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const settings = await getAllSiteSettings();
    res.status(200).json({
      success: true,
      data: {
        logoUrl: settings.logo_url || "/selaigor1.png",
        siteName: settings.site_name || "Selaigor",
      },
    });
  } catch (error) {
    console.error("Failed to fetch public settings:", error);
    res.status(500).json({
      success: false,
      message: "Could not retrieve settings.",
    });
  }
}
