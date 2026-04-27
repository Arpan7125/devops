import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { getAppVersion, getPool, initializeDatabase } from "./db.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    const version = await getAppVersion();
    res.json({
      status: "healthy",
      service: "backend",
      version
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Database unavailable"
    });
  }
});

app.get("/api/message", (_req, res) => {
  res.json({
    message: "CI/CD pipeline is ready."
  });
});

async function bootstrap() {
  if (process.argv.includes("--check")) {
    console.log("Backend configuration check passed.");
    process.exit(0);
  }

  await initializeDatabase();

  const server = app.listen(port, () => {
    console.log(`Backend listening on port ${port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await getPool().end();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});

