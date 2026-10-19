import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import type { RequestHandler } from "express";

const uploadDirectory = path.join(__dirname, "../../public/uploads/avatars");

const upload = multer({
  storage: multer.diskStorage({
    destination(_req, _file, callback) {
      fs.mkdir(uploadDirectory, { recursive: true }, (error) => callback(error, uploadDirectory));
    },
    filename(_req, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase() || ".jpg";
      callback(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new Error('Only JPG, PNG, and WebP images are accepted.'));
      return;
    }
    callback(null, true);
  },
}).single('profileImage');

export const parseProfilePhoto: RequestHandler = (req, res, next) => {
  upload(req, res, (error: unknown) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ success: false, message: 'Profile photo must be 5 MB or smaller.' });
      return;
    }
    res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : 'The profile photo could not be uploaded.',
    });
  });
};
