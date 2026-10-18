
import type { Request, Response } from "express";
import db from "../config/db";
import jwt from "jsonwebtoken";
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
      `SELECT id, name, phone, email, role, created_at, updated_at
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