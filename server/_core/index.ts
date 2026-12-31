import "dotenv/config";
import { createHash } from "node:crypto";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import * as db from "../db";
import { getStoreSnapshot, saveStoreSnapshot } from "../db";
import { createContext } from "./context";
import { sdk } from "./sdk";
import { getSessionCookieOptions } from "./cookies";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.post("/api/auth/email-login", async (req, res) => {
    try {
      const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: "Escribe un correo válido." });
        return;
      }

      const snapshot = await getStoreSnapshot<{ settings?: { adminEmails?: unknown } }>();
      const configuredEmails = Array.isArray(snapshot?.settings?.adminEmails)
        ? snapshot.settings.adminEmails.filter((value): value is string => typeof value === "string")
        : [];
      const allowedEmails = new Set([
        "christiancamposserrate6@gmail.com",
        "floresballon@hotmail.com",
        ...configuredEmails.map(value => value.trim().toLowerCase()),
      ]);
      if (!allowedEmails.has(email)) {
        res.status(403).json({ error: "Este correo no está autorizado como administrador." });
        return;
      }

      const openId = `email:${createHash("sha256").update(email).digest("hex").slice(0, 58)}`;
      await db.upsertUser({
        openId,
        name: email.split("@")[0],
        email,
        loginMethod: "email",
        role: "admin",
        lastSignedIn: new Date(),
      });
      const sessionToken = await sdk.createSessionToken(openId, { name: email.split("@")[0] });
      res.cookie("webdev_app_session", sessionToken, {
        ...getSessionCookieOptions(req),
        maxAge: 1000 * 60 * 60 * 24 * 30,
      });
      res.set("Cache-Control", "no-store").json({ ok: true });
    } catch (error) {
      console.error("[Auth] Email login failed:", error instanceof Error ? error.message : "unknown error");
      res.status(503).json({ error: "No se pudo iniciar sesión. Inténtalo nuevamente." });
    }
  });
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
