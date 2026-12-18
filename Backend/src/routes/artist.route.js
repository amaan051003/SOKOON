import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import authorizeRoles from "../middlewares/role.middleware.js";
import {
  registerArtist,
  editArtistProfile,
  getArtistProfile,
} from "../controllers/artist.controller.js";
import upload from "../middlewares/upload.middleware.js";
import { authRateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

const uploadArtistImages = (req, res, next) => {
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ])(req, res, (error) => {
    if (error) {
      const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

      return res.status(statusCode).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Each image must be smaller than 5 MB."
            : error.message || "Invalid image upload.",
      });
    }

    next();
  });
};

router.post("/register", authRateLimiter, registerArtist);
router.get(
  "/profile",
  authMiddleware,
  authorizeRoles("artist"),
  getArtistProfile,
);
router.patch(
  "/profile",
  authMiddleware,
  authorizeRoles("artist"),
  uploadArtistImages,
  editArtistProfile,
);
export default router;