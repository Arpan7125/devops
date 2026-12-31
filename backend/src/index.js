import "dotenv/config";
import { app } from "./app.js";
import { getPool, initializeDatabase } from "./db.js";

const port = Number(process.env.PORT || 5000);

async function bootstrap() {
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

