import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    console.log(
      `🚀 Server running at http://localhost:${env.PORT}`
    );
  });

  const gracefulShutdown = (signal: string): void => {
    console.log(`\n${signal} received. Shutting down...`);

    server.close(() => {
      console.log("HTTP server closed");

      process.exit(0);
    });
  };

  process.on("SIGTERM", () => {
    gracefulShutdown("SIGTERM");
  });

  process.on("SIGINT", () => {
    gracefulShutdown("SIGINT");
  });
}

bootstrap().catch((error) => {
  console.error("❌ Failed to start application");

  if (error instanceof Error) {
    console.error(error.message);
  }

  process.exit(1);
});