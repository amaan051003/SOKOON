import express from "express";
import multer from "multer";

import {
  createMusic,
  getAllMusic,
  getMyMusic,
  getMusicById,
  deleteMusic,
  publishMusic,
  unpublishMusic,
  getPublicMusic,
} from "../controllers/music.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

// Multer configuration
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    if (!file.mimetype?.startsWith("audio/")) {
      return callback(new Error("Only audio files are allowed."));
    }

    callback(null, true);
  },
});

// Artist-only authorization
const requireArtist = (req, res, next) => {
  if (!req.user || req.user.role !== "artist") {
    return res.status(403).json({
      success: false,
      message: "Only artists can perform this action.",
    });
  }

  next();
};

// Multer error handling
const uploadMusic = (req, res, next) => {
  upload.single("music")(req, res, (error) => {
    if (error) {
      const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

      return res.status(statusCode).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Music file must be smaller than 50 MB."
            : error.message,
      });
    }

    next();
  });
};

router.get("/public", getPublicMusic);

router.post("/upload", authMiddleware, requireArtist, uploadMusic, createMusic);

router.get("/my", authMiddleware, requireArtist, getMyMusic);

router.get("/", authMiddleware, getAllMusic);

router.get("/:id", authMiddleware, getMusicById);

router.delete("/:id", authMiddleware, requireArtist, deleteMusic);

router.patch("/:id/publish", authMiddleware, requireArtist, publishMusic);

router.patch("/:id/unpublish", authMiddleware, requireArtist, unpublishMusic);

export default router;
