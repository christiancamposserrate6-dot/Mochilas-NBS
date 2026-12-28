import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { getStoreSnapshot, saveStoreSnapshot } from "../db";
import { createContext } from "./context";
import { sdk } from "./sdk";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.get("/api/store/catalog", async (_req, res) => {
    try {
      const snapshot = await getStoreSnapshot();
      res.json(snapshot ?? { products: null, categories: null, settings: null });
    } catch (error) {
      console.error("[Store] Failed to read catalog:", error);
      res.status(503).json({ products: null, categories: null, settings: null });
    }
  });
  app.get("/api/store/settings", async (_req, res) => {
    try {
      const snapshot = await getStoreSnapshot<{ settings?: Record<string, unknown> }>();
      res.json(snapshot?.settings ?? null);
    } catch (error) {
      console.error("[Store] Failed to read settings:", error);
      res.status(503).json({ error: "Settings storage unavailable" });
    }
  });
  app.post("/api/store/settings", async (req, res) => {
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin access required" });
      const settings = req.body;
      if (!settings || typeof settings !== "object" || Array.isArray(settings)) return res.status(400).json({ error: "Invalid settings payload" });
      const current = await getStoreSnapshot<{ products?: unknown[]; categories?: string[] }>();
      await saveStoreSnapshot({ products: current?.products ?? [], categories: current?.categories ?? [], settings });
      res.json({ ok: true });
    } catch (error) {
      console.error("[Store] Failed to save settings:", error);
      res.status(503).json({ error: "Settings storage unavailable" });
    }
  });
  app.post("/api/store/catalog", async (req, res) => {
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin access required" });
      const { products, categories, settings } = req.body ?? {};
      if (!Array.isArray(products) || !Array.isArray(categories) || !settings || typeof settings !== "object") return res.status(400).json({ error: "Invalid catalog payload" });
      const current = await getStoreSnapshot<{ settings?: Record<string, unknown> }>();
      await saveStoreSnapshot({ products, categories, settings: current?.settings ?? settings });
      res.json({ ok: true });
    } catch (error) {
      console.error("[Store] Failed to save catalog:", error);
      res.status(503).json({ error: "Catalog storage unavailable" });
    }
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
