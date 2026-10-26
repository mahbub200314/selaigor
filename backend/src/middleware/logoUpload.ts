import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import type { RequestHandler } from "express";

const uploadDirectory = path.join(__dirname, "../../public/uploads/branding");

const storage = multer.diskStorage({
  destination(_req, _file, callback) {
    fs.mkdir(uploadDirectory, { recursive: true }, (error) =>
      callback(error, uploadDirectory)
    );
  },
  filename(_req, file, callback) {
    const rawExt = path.extname(file.originalname).toLowerCase();
    const ext = rawExt && rawExt.length <= 5 ? rawExt : ".png";
    callback(null, `logo-${Date.now()}-${randomUUID().slice(0, 8)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];
    if (!allowed.includes(file.mimetype)) {
      callback(new Error("Only PNG, JPG, WebP, or SVG logo images are accepted."));
      return;
    }
    callback(null, true);
  },
}).single("logo");

export const parseLogoUpload: RequestHandler = (req, res, next) => {
  upload(req, res, (error: unknown) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({
        success: false,
        message: "Logo image must be 5 MB or smaller.",
      });
      return;
    }
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "The logo image could not be uploaded.",
    });
  });
};

