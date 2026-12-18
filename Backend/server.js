import "dotenv/config";
import mongoose from "mongoose";
import app from "./src/index.js";
import connectDB from "./src/db/db.js";

const REQUIRED_ENV_VARS = ["MONGOURL", "JWTSECRET"];

const validateEnv = () => {
  const missing = REQUIRED_ENV_VARS.filter(
    (key) => !process.env[key] || !String(process.env[key]).trim(),
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(", ")}`,
    );
  }
};

const PORT = Number(process.env.PORT) || 3000;

let server;

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`Server Is Running http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup aborted:", error.message);
    process.exit(1);
  }
};

startServer();
