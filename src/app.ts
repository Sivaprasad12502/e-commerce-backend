import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import { notFound } from "./common/middleware/notFound.js";
import { errorHandler } from "./common/errors/errorHandler.js";
import apiRoutes from "./routes/index.js";
import { apiLimiter } from "./common/middleware/rateLimiter.js";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import { swaggerSpec } from "./config/swagger.js";

const app = express();

//
// Security
//

app.use(helmet());

//
// CORS
//

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);

//
// Rate limiting
//



app.use("/api", apiLimiter);

//
// Body parsing
//

app.use(
  express.json({
    limit: "1mb",
  })
);
app.use(cookieParser())

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

//
// Request logging
//

if (env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

//
// Health check
//

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "E-commerce API is healthy",
    data: {
      environment: env.NODE_ENV,
    },
  });
});

//
// API root
//

app.get("/api/v1", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "E-commerce API v1",
  });
});

//
// API routes
//
app.use("/api/v1", apiRoutes);

//
// 404
//

app.use(notFound);

//
// Global error handler
//

app.use(errorHandler);

export default app;