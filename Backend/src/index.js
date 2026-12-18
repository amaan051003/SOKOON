import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js";
import musicRoute from "./routes/music.route.js";
import artistRoute from "./routes/artist.route.js";
const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoute);
app.use("/api/music", musicRoute);
app.use("/api/artist", artistRoute);

// Fallback for unknown API routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Centralized JSON error handler
app.use((err, req, res, _next) => {
  if (err?.name === "MulterError") {
    const statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(statusCode).json({
      success: false,
      message: err.message || "File upload error.",
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload.",
    });
  }

  const statusCode =
    Number.isInteger(err?.statusCode) && err.statusCode >= 400
      ? err.statusCode
      : Number.isInteger(err?.status) && err.status >= 400
        ? err.status
        : 500;

  if (statusCode >= 500) {
    console.error("[Server Error]:", err?.message || err);
  }

  const message =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error."
      : err?.message || "Internal server error.";

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

export default app;