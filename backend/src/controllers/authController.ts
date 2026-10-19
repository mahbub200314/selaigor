
import type { Request, Response } from "express";
import db from "../config/db";
import jwt from "jsonwebtoken";

import { createHash, randomBytes } from "crypto";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";

import {
  createUser,
  findUserByEmailOrPhone,
  findUserByLogin, verifyPassword
} from "../models/authModel";

const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// sign up controller
export async function register(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { name, phone, email, password } = req.body ?? {};

    // 1. Validate input types
    if (
      typeof name !== "string" ||
      typeof phone !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
      return;
    }

    // 2. Normalize input
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/[\s-]/g, "");
    const cleanEmail = email.trim().toLowerCase();

    // Normalize 8801... and +8801... to 01...
    const normalizedPhone = cleanPhone.replace(
      /^\+?88(?=01[3-9]\d{8}$)/,
      "0",
    );

    // 3. Validate fields
    if (cleanName.length < 3 || cleanName.length > 100) {
      res.status(400).json({
        success: false,
        message: "Name must be between 3 and 100 characters.",
      });
      return;
    }

    if (!phoneRegex.test(cleanPhone)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid Bangladeshi phone number.",
      });
      return;
    }

    if (cleanEmail.length > 255 || !emailRegex.test(cleanEmail)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and at most 72 bytes.",
      });
      return;
    }

    // 4. Check duplicate email or phone
    const existingUser = await findUserByEmailOrPhone(
      cleanEmail,
      normalizedPhone,
    );

    if (existingUser) {
      const duplicateField =
        existingUser.email === cleanEmail ? "email" : "phone";

      res.status(409).json({
        success: false,
        message:
          duplicateField === "email"
            ? "An account with this email already exists."
            : "An account with this phone number already exists.",
      });
      return;
    }

    // 5. Create customer account
    // Role is intentionally NOT accepted from the client.
    const userId = await createUser({
      name: cleanName,
      phone: normalizedPhone,
      email: cleanEmail,
      password,
    });
    
    // Generate JWT token after successful signup
      const secret = process.env.JWT_SECRET;

      if (!secret) {
        console.error("JWT_SECRET is missing.");

        res.status(500).json({
          success: false,
          message: "Server configuration error.",
        });
        return;
      }

      const token = jwt.sign(
        {
          sub: String(userId),
          role: "customer",
        },
        secret,
        { expiresIn: "1d" },
      );



    // 6. Send safe response
    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: {
        id: userId,
        name: cleanName,
        phone: normalizedPhone,
        email: cleanEmail,
        role: "customer",
      },
    });
  } catch (error: unknown) {
    // Handle concurrent duplicate registrations
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      res.status(409).json({
        success: false,
        message: "This email or phone number is already registered.",
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
}



// login controller...*:

export async function login(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { identifier, password } = req.body ?? {};

    if (
      typeof identifier !== "string" ||
      typeof password !== "string" ||
      !identifier.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email/phone and password are required.",
      });
      return;
    }

    const cleanIdentifier = identifier.trim().toLowerCase();

    const user = await findUserByLogin(cleanIdentifier);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email/phone or password.",
      });
      return;
    }

    const isPasswordValid = await verifyPassword(
      password,
      user.password_hash,
    );

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email/phone or password.",
      });
      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("JWT_SECRET is missing.");

      res.status(500).json({
        success: false,
        message: "Server configuration error.",
      });
      return;
    }

    const token = jwt.sign(
      {
        sub: String(user.id),
        role: user.role,
      },
      secret,
      { expiresIn: "1d" },
    );

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
}

//after login or signup get profile

export async function getProfile(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!req.authUser) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const [rows] = await db.execute(
      `SELECT id, name, phone, email, profile_image, role, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.authUser.id],
    );

    const users = rows as {
      id: number;
      name: string;
      phone: string;
      email: string;
      profile_image: string | null;
      role: string;
      created_at: Date;
      updated_at: Date;
    }[];

    if (users.length === 0) {
      res.status(404).json({
        success: false,
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: users[0],
    });
  } catch (error) {
    console.error("Profile error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    if (!req.authUser) {
      res.status(401).json({ success: false, message: "Authentication is required." });
      return;
    }

    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.replace(/[\s-]/g, "") : "";
    const normalizedPhone = phone.replace(/^\+?88(?=01[3-9]\d{8}$)/, "0");

    if (name.length < 3 || name.length > 100) {
      res.status(400).json({ success: false, message: "Name must be between 3 and 100 characters." });
      return;
    }
    if (!phoneRegex.test(phone)) {
      res.status(400).json({ success: false, message: "Please provide a valid Bangladeshi phone number." });
      return;
    }

    const profileImage = req.file ? `/uploads/avatars/${req.file.filename}` : null;
    const [result] = await db.execute(
      `UPDATE users SET name = ?, phone = ?, profile_image = COALESCE(?, profile_image) WHERE id = ?`,
      [name, normalizedPhone, profileImage, req.authUser.id],
    );
    if ((result as { affectedRows: number }).affectedRows !== 1) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    const [rows] = await db.execute(
      `SELECT id, name, phone, email, profile_image, role, created_at, updated_at FROM users WHERE id = ? LIMIT 1`,
      [req.authUser.id],
    );
    res.status(200).json({ success: true, message: "Profile updated successfully.", user: (rows as unknown[])[0] });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      res.status(409).json({ success: false, message: "This phone number is already in use." });
      return;
    }
    console.error("Profile update error:", error);
    res.status(500).json({ success: false, message: "Unable to update profile right now." });
  }
}




// forgot password....................................................

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD?.replace(/\s/g, ""),
  },
});

// Forgot Password
export async function forgotPassword(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!emailRegex.test(email) || email.length > 255) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    const [rows] = await db.execute(
      `SELECT id, email FROM users WHERE email = ? LIMIT 1`,
      [email],
    );

    const users = rows as { id: number; email: string }[];

    // একই response দিলে account enumeration কমানো যায়
    const message =
      "If an account exists with this email, a password reset link will be sent.";

    if (users.length === 0) {
      res.status(200).json({ success: true, message });
      return;
    }

    if (
      !process.env.SMTP_EMAIL ||
      !process.env.SMTP_APP_PASSWORD ||
      !process.env.FRONTEND_URL
    ) {
      throw new Error("SMTP or frontend URL configuration is missing.");
    }

    // Generate a secure, random, one-time token
    const token = randomBytes(32).toString("hex");

    // Only store the token hash in the database
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const user = users[0];

    await db.execute(
      `UPDATE users
       SET reset_password_token_hash = ?,
           reset_password_expires_at = ?
       WHERE id = ?`,
      [tokenHash, expiresAt, user.id],
    );

    const resetUrl =
      `${process.env.FRONTEND_URL.replace(/\/$/, "")}` +
      `/reset-password?token=${token}`;

    try {
      await transporter.sendMail({
        from: process.env.SMTP_EMAIL,
        to: user.email,
        subject: "Reset your Selaigor password",
        text:
          `You requested a password reset for your Selaigor account.\n\n` +
          `Open this link to reset your password:\n${resetUrl}\n\n` +
          `This link expires in 15 minutes. If you did not request this, ignore this email.`,
        html: `
          <h2>Reset your Selaigor password</h2>
          <p>Click the button below to choose a new password.</p>
          <p>
            <a href="${resetUrl}"
               style="display:inline-block;padding:12px 20px;
               background:#111;color:#fff;text-decoration:none;
               border-radius:6px;">
              Reset Password
            </a>
          </p>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
        `,
      });
    } catch (emailError) {
      // Invalidate the token if the email could not be sent
      await db.execute(
        `UPDATE users
         SET reset_password_token_hash = NULL,
             reset_password_expires_at = NULL
         WHERE id = ? AND reset_password_token_hash = ?`,
        [user.id, tokenHash],
      );

      throw emailError;
    }

    res.status(200).json({ success: true, message });
  } catch (error) {
    console.error("Forgot password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    });
  }
}

// Reset Password
export async function resetPassword(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { token, password } = req.body ?? {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token) ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid reset request.",
      });
      return;
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and at most 72 bytes.",
      });
      return;
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const passwordHash = await bcrypt.hash(password, 12);

    // Update only if the token is valid and has not expired.
    // Clearing the token makes it single-use.
    const [result] = await db.execute(
      `UPDATE users
       SET password_hash = ?,
           reset_password_token_hash = NULL,
           reset_password_expires_at = NULL
       WHERE reset_password_token_hash = ?
         AND reset_password_expires_at > NOW()`,
      [passwordHash, tokenHash],
    );

    const updateResult = result as { affectedRows: number };

    if (updateResult.affectedRows !== 1) {
      res.status(400).json({
        success: false,
        message: "This reset link is invalid or has expired.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
}
