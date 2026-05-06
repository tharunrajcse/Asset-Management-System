import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDb } from "./utils/db.js";
import { notFound, errorHandler } from "./middleware/errors.js";
import authRoutes from "./routes/auth.routes.js";
import requestRoutes from "./routes/request.routes.js";
import reportsRoutes from "./routes/reports.routes.js";
import assetRoutes from "./routes/asset.routes.js";
import { seedDemoUsers } from "./utils/seed.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/admin/assets", assetRoutes);

app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 4000);

async function start() {
  await connectDb(process.env.MONGO_URI);
  await seedDemoUsers();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on http://localhost:${port}`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

