import cors from "cors";
import express from "express";
import { getAppVersion } from "./db.js";

export const app = express();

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
