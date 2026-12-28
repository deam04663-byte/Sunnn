// server/app.ts
import express from "express";
import { z } from "zod";

// server/db.ts
import crypto2 from "node:crypto";
import fs from "node:fs";
import path from "node:path";

// server/security.ts
import crypto from "node:crypto";
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}
function verifyPassword(password, expectedHash, salt) {
  if (!password || !expectedHash || !salt) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  const hashA = crypto.createHash("sha256").update(bufA).digest();
  const hashB = crypto.createHash("sha256").update(bufB).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}
function generateSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}
function hashSessionToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function generateId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}
function csvCell(value) {
  const str = String(value ?? "");
  const trimmed = str.trimStart();
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
function isValidImageSrc(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/src/assets/") || trimmed.startsWith("/assets/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function isEnvAdminConfigured() {
  const email = (process.env.ADMIN_EMAIL || "").trim();
  const password = process.env.ADMIN_PASSWORD || "";
  return email.length > 0 && password.length >= 6;
}

// server/db.ts
var IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
var DATA_DIR = IS_SERVERLESS ? "/tmp" : path.resolve(process.cwd(), "data");
var DB_FILE = path.join(DATA_DIR, "sunsun-store.json");
var SEED_STORE_INFO = {
  brandName: "\u0E0B\u0E31\u0E19\u0E0B\u0E31\u0E19",
  englishName: "Sunsun",
  tagline: "\u0E04\u0E27\u0E32\u0E21\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E17\u0E35\u0E48\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E07\u0E48\u0E32\u0E22\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19\u0E43\u0E19\u0E24\u0E14\u0E39\u0E2B\u0E19\u0E32\u0E27",
  freeShippingThreshold: 1500,
  shippingFee: 60,
  bankInfo: {
    bankName: "\u0E18\u0E19\u0E32\u0E04\u0E32\u0E23\u0E01\u0E2A\u0E34\u0E01\u0E23\u0E44\u0E17\u0E22 (KBank)",
    accountName: "\u0E1A\u0E08\u0E01. \u0E0B\u0E31\u0E19\u0E0B\u0E31\u0E19 \u0E27\u0E34\u0E19\u0E40\u0E17\u0E2D\u0E23\u0E4C \u0E2A\u0E42\u0E15\u0E23\u0E4C",
    accountNumber: "124-8-90342-1"
  },
  promptPayId: "081-234-5678",
  contact: {
    phone: "02-480-1924",
    email: "hello@sunsun-winter.example",
    lineId: "@sunsun.winter",
    address: "88/12 \u0E16\u0E19\u0E19\u0E19\u0E34\u0E21\u0E21\u0E32\u0E19\u0E40\u0E2B\u0E21\u0E34\u0E19\u0E17\u0E4C \u0E15\u0E33\u0E1A\u0E25\u0E2A\u0E38\u0E40\u0E17\u0E1E \u0E2D\u0E33\u0E40\u0E20\u0E2D\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E08\u0E31\u0E07\u0E2B\u0E27\u0E31\u0E14\u0E40\u0E0A\u0E35\u0E22\u0E07\u0E43\u0E2B\u0E21\u0E48 50200",
    hours: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C \u2013 \u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C \xB7 09:00 \u2013 20:00 \u0E19."
  }
};
function createSeedDatabase() {
  const now = (/* @__PURE__ */ new Date("2026-12-20T09:00:00.000Z")).toISOString();
  const catHoodie = "cat_hoodie";
  const catKnit = "cat_knit";
  const catCoat = "cat_coat";
  const catJacket = "cat_jacket";
  const categories = [
    {
      id: catHoodie,
      slug: "hoodie",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2E\u0E39\u0E49\u0E14",
      description: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2E\u0E39\u0E49\u0E14\u0E1C\u0E49\u0E32\u0E04\u0E2D\u0E15\u0E15\u0E2D\u0E19\u0E1F\u0E25\u0E35\u0E0B\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E19\u0E32 \u0E19\u0E38\u0E48\u0E21\u0E2D\u0E38\u0E48\u0E19 \u0E2A\u0E27\u0E21\u0E43\u0E2A\u0E48\u0E2A\u0E1A\u0E32\u0E22\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19",
      sortOrder: 1,
      createdAt: now
    },
    {
      id: catKnit,
      slug: "knitwear",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21",
      description: "\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E16\u0E31\u0E01\u0E25\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E13\u0E35\u0E15\u0E41\u0E25\u0E30\u0E04\u0E32\u0E23\u0E4C\u0E14\u0E34\u0E41\u0E01\u0E19\u0E42\u0E21\u0E41\u0E2E\u0E23\u0E4C\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E25\u0E30\u0E21\u0E38\u0E19",
      sortOrder: 2,
      createdAt: now
    },
    {
      id: catCoat,
      slug: "coat",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E42\u0E04\u0E49\u0E17",
      description: "\u0E42\u0E2D\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E42\u0E04\u0E49\u0E17\u0E1C\u0E49\u0E32\u0E27\u0E39\u0E25\u0E17\u0E23\u0E07\u0E04\u0E25\u0E32\u0E2A\u0E2A\u0E34\u0E01 \u0E01\u0E31\u0E19\u0E25\u0E21\u0E2B\u0E19\u0E32\u0E27\u0E44\u0E14\u0E49\u0E14\u0E35\u0E40\u0E22\u0E35\u0E48\u0E22\u0E21",
      sortOrder: 3,
      createdAt: now
    },
    {
      id: catJacket,
      slug: "jacket",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E08\u0E47\u0E01\u0E40\u0E01\u0E47\u0E15",
      description: "\u0E41\u0E08\u0E47\u0E01\u0E40\u0E01\u0E47\u0E15\u0E1A\u0E38\u0E19\u0E27\u0E21\u0E19\u0E49\u0E33\u0E2B\u0E19\u0E31\u0E01\u0E40\u0E1A\u0E32 \u0E01\u0E31\u0E19\u0E25\u0E21\u0E41\u0E25\u0E30\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E19\u0E49\u0E33\u0E44\u0E14\u0E49\u0E25\u0E07\u0E15\u0E31\u0E27",
      sortOrder: 4,
      createdAt: now
    }
  ];
  const products = [
    {
      id: "prd_hoodie_cream",
      sku: "SS-HD-001",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2E\u0E39\u0E49\u0E14\u0E1F\u0E25\u0E35\u0E0B\u0E42\u0E2D\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E44\u0E0B\u0E2A\u0E4C \u0E2A\u0E35\u0E04\u0E23\u0E35\u0E21",
      categoryId: catHoodie,
      price: 1190,
      compareAtPrice: 1450,
      description: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2E\u0E39\u0E49\u0E14\u0E04\u0E2D\u0E15\u0E15\u0E2D\u0E19\u0E2D\u0E2D\u0E23\u0E4C\u0E41\u0E01\u0E19\u0E34\u0E01\u0E1A\u0E38\u0E1F\u0E25\u0E35\u0E0B\u0E14\u0E49\u0E32\u0E19\u0E43\u0E19\u0E2B\u0E19\u0E32\u0E19\u0E38\u0E48\u0E21 420 \u0E41\u0E01\u0E23\u0E21 \u0E15\u0E31\u0E14\u0E40\u0E22\u0E47\u0E1A\u0E17\u0E23\u0E07\u0E42\u0E2D\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E44\u0E0B\u0E2A\u0E4C\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E35 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E0A\u0E37\u0E2D\u0E01\u0E14\u0E36\u0E07\u0E2A\u0E35\u0E40\u0E1A\u0E08\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19 \u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2D\u0E32\u0E01\u0E32\u0E28 12\u201322\xB0C",
      material: "Cotton 80% \xB7 Recycled Polyester Fleece 20% (420 GSM)",
      care: "\u0E0B\u0E31\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E42\u0E2B\u0E21\u0E14\u0E16\u0E19\u0E2D\u0E21\u0E1C\u0E49\u0E32\u0E14\u0E49\u0E27\u0E22\u0E19\u0E49\u0E33\u0E40\u0E22\u0E47\u0E19 \u0E15\u0E32\u0E01\u0E43\u0E19\u0E17\u0E35\u0E48\u0E23\u0E48\u0E21 \u0E2B\u0E25\u0E35\u0E01\u0E40\u0E25\u0E35\u0E48\u0E22\u0E07\u0E01\u0E32\u0E23\u0E2D\u0E1A\u0E23\u0E49\u0E2D\u0E19\u0E08\u0E31\u0E14",
      imageUrl: "/src/assets/images/product_hoodie_cream_1798423091204.jpg",
      colors: [
        { name: "\u0E04\u0E23\u0E35\u0E21\u0E19\u0E21", hex: "#F2EBE0" },
        { name: "\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25\u0E42\u0E2D\u0E4A\u0E15", hex: "#B9A38E" },
        { name: "\u0E1F\u0E49\u0E32\u0E2B\u0E21\u0E2D\u0E01", hex: "#C6D9E6" }
      ],
      sizes: ["S", "M", "L", "XL"],
      stock: 28,
      featured: true,
      bestseller: true,
      isNew: false,
      active: true,
      createdAt: "2026-11-10T08:00:00.000Z",
      updatedAt: now
    },
    {
      id: "prd_knit_cocoa",
      sku: "SS-KN-002",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E16\u0E31\u0E01\u0E25\u0E32\u0E22\u0E40\u0E04\u0E40\u0E1A\u0E34\u0E25 \u0E2A\u0E35\u0E42\u0E01\u0E42\u0E01\u0E49",
      categoryId: catKnit,
      price: 1490,
      compareAtPrice: 1790,
      description: "\u0E2A\u0E40\u0E27\u0E15\u0E40\u0E15\u0E2D\u0E23\u0E4C\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E16\u0E31\u0E01\u0E25\u0E32\u0E22\u0E40\u0E04\u0E40\u0E1A\u0E34\u0E25\u0E2B\u0E19\u0E32\u0E1E\u0E34\u0E40\u0E28\u0E29 \u0E43\u0E2B\u0E49\u0E21\u0E34\u0E15\u0E34\u0E2A\u0E27\u0E22\u0E04\u0E25\u0E32\u0E2A\u0E2A\u0E34\u0E01 \u0E2A\u0E31\u0E21\u0E1C\u0E31\u0E2A\u0E19\u0E38\u0E48\u0E21\u0E44\u0E21\u0E48\u0E23\u0E30\u0E04\u0E32\u0E22\u0E1C\u0E34\u0E27 \u0E42\u0E17\u0E19\u0E2A\u0E35\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25\u0E42\u0E01\u0E42\u0E01\u0E49\u0E41\u0E21\u0E15\u0E0A\u0E4C\u0E07\u0E48\u0E32\u0E22\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E07\u0E40\u0E01\u0E07\u0E22\u0E35\u0E19\u0E2A\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E1C\u0E49\u0E32\u0E27\u0E39\u0E25",
      material: "Merino Wool Blend 60% \xB7 Soft Acrylic 40%",
      care: "\u0E0B\u0E31\u0E01\u0E21\u0E37\u0E2D\u0E14\u0E49\u0E27\u0E22\u0E19\u0E49\u0E33\u0E22\u0E32\u0E0B\u0E31\u0E01\u0E1C\u0E49\u0E32\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E02\u0E19\u0E2A\u0E31\u0E15\u0E27\u0E4C \u0E1A\u0E35\u0E1A\u0E19\u0E49\u0E33\u0E40\u0E1A\u0E32\u0E46 \u0E41\u0E25\u0E49\u0E27\u0E15\u0E32\u0E01\u0E41\u0E19\u0E27\u0E19\u0E2D\u0E19",
      imageUrl: "/src/assets/images/product_knit_brown_1798423088090.jpg",
      colors: [
        { name: "\u0E42\u0E01\u0E42\u0E01\u0E49", hex: "#6E4C3B" },
        { name: "\u0E04\u0E23\u0E35\u0E21\u0E27\u0E32\u0E19\u0E34\u0E25\u0E25\u0E32", hex: "#EEE6D8" },
        { name: "\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25\u0E40\u0E02\u0E49\u0E21", hex: "#463127" }
      ],
      sizes: ["S", "M", "L", "XL"],
      stock: 19,
      featured: true,
      bestseller: true,
      isNew: true,
      active: true,
      createdAt: "2026-11-18T08:00:00.000Z",
      updatedAt: now
    },
    {
      id: "prd_coat_camel",
      sku: "SS-CT-003",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E42\u0E04\u0E49\u0E17\u0E27\u0E39\u0E25\u0E01\u0E23\u0E30\u0E14\u0E38\u0E21\u0E2A\u0E2D\u0E07\u0E41\u0E16\u0E27 \u0E2A\u0E35\u0E04\u0E32\u0E40\u0E21\u0E25",
      categoryId: catCoat,
      price: 3490,
      compareAtPrice: 4200,
      description: "\u0E42\u0E2D\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E42\u0E04\u0E49\u0E17\u0E1C\u0E49\u0E32\u0E27\u0E39\u0E25\u0E17\u0E23\u0E07\u0E40\u0E17\u0E40\u0E25\u0E2D\u0E23\u0E4C\u0E01\u0E23\u0E30\u0E14\u0E38\u0E21\u0E40\u0E02\u0E32\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E2A\u0E2D\u0E07\u0E41\u0E16\u0E27 \u0E1A\u0E38\u0E0B\u0E31\u0E1A\u0E43\u0E19\u0E0B\u0E32\u0E15\u0E34\u0E19\u0E40\u0E15\u0E47\u0E21\u0E15\u0E31\u0E27\u0E0A\u0E48\u0E27\u0E22\u0E01\u0E31\u0E01\u0E40\u0E01\u0E47\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E44\u0E14\u0E49\u0E14\u0E35\u0E40\u0E22\u0E35\u0E48\u0E22\u0E21 \u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E17\u0E23\u0E34\u0E1B\u0E15\u0E48\u0E32\u0E07\u0E1B\u0E23\u0E30\u0E40\u0E17\u0E28\u0E2B\u0E23\u0E37\u0E2D\u0E2D\u0E32\u0E01\u0E32\u0E28\u0E2B\u0E19\u0E32\u0E27 0\u201315\xB0C",
      material: "Australian Wool 75% \xB7 Cashmere 10% \xB7 Polyamide 15%",
      care: "\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0B\u0E31\u0E01\u0E41\u0E2B\u0E49\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E41\u0E02\u0E27\u0E19\u0E14\u0E49\u0E27\u0E22\u0E44\u0E21\u0E49\u0E41\u0E02\u0E27\u0E19\u0E17\u0E23\u0E07\u0E01\u0E27\u0E49\u0E32\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E23\u0E31\u0E01\u0E29\u0E32\u0E23\u0E39\u0E1B\u0E17\u0E23\u0E07\u0E44\u0E2B\u0E25\u0E48",
      imageUrl: "/src/assets/images/product_coat_camel_1798423091438.jpg",
      colors: [
        { name: "\u0E04\u0E32\u0E40\u0E21\u0E25", hex: "#9E734E" },
        { name: "\u0E04\u0E23\u0E35\u0E21\u0E07\u0E32\u0E0A\u0E49\u0E32\u0E07", hex: "#E8E0D4" },
        { name: "\u0E40\u0E2D\u0E2A\u0E40\u0E1B\u0E23\u0E2A\u0E42\u0E0B", hex: "#3B2C24" }
      ],
      sizes: ["S", "M", "L"],
      stock: 12,
      featured: true,
      bestseller: true,
      isNew: false,
      active: true,
      createdAt: "2026-11-05T08:00:00.000Z",
      updatedAt: now
    },
    {
      id: "prd_jacket_frost",
      sku: "SS-JK-004",
      name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E08\u0E47\u0E01\u0E40\u0E01\u0E47\u0E15\u0E14\u0E32\u0E27\u0E19\u0E4C\u0E1E\u0E31\u0E1F\u0E40\u0E1F\u0E2D\u0E23\u0E4C \u0E2A\u0E35\u0E1F\u0E49\u0E32\u0E44\u0E2D\u0E0B\u0E4C",
      categoryId: catJacket,
      price: 2590,
      compareAtPrice: 2990,
      description: "\u0E41\u0E08\u0E47\u0E01\u0E40\u0E01\u0E47\u0E15\u0E1A\u0E38\u0E19\u0E27\u0E21\u0E01\u0E31\u0E19\u0E25\u0E21\u0E2A\u0E35\u0E1F\u0E49\u0E32\u0E2D\u0E48\u0E2D\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E41\u0E21\u0E15\u0E15\u0E4C \u0E04\u0E2D\u0E15\u0E31\u0E49\u0E07\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E25\u0E21\u0E2B\u0E19\u0E32\u0E27 \u0E40\u0E04\u0E25\u0E37\u0E2D\u0E1A\u0E1C\u0E34\u0E27\u0E01\u0E31\u0E19\u0E25\u0E30\u0E2D\u0E2D\u0E07\u0E19\u0E49\u0E33\u0E41\u0E25\u0E30\u0E2B\u0E34\u0E21\u0E30\u0E40\u0E1A\u0E32\u0E46 \u0E19\u0E49\u0E33\u0E2B\u0E19\u0E31\u0E01\u0E40\u0E1A\u0E32\u0E41\u0E15\u0E48\u0E43\u0E2B\u0E49\u0E04\u0E27\u0E32\u0E21\u0E2D\u0E38\u0E48\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A -5 \u0E16\u0E36\u0E07 10\xB0C",
      material: "Matte Nylon Shell \xB7 Thermal Down Alternative Fill",
      care: "\u0E0B\u0E31\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E43\u0E19\u0E16\u0E38\u0E07\u0E16\u0E19\u0E2D\u0E21\u0E1C\u0E49\u0E32\u0E42\u0E2B\u0E21\u0E14\u0E2D\u0E48\u0E2D\u0E19\u0E42\u0E22\u0E19 \u0E15\u0E32\u0E01\u0E43\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E32\u0E01\u0E32\u0E28\u0E16\u0E48\u0E32\u0E22\u0E40\u0E17",
      imageUrl: "/src/assets/images/product_jacket_lightblue_1798423092956.jpg",
      colors: [
        { name: "\u0E1F\u0E49\u0E32\u0E44\u0E2D\u0E0B\u0E4C", hex: "#BED5E4" },
        { name: "\u0E02\u0E32\u0E27\u0E2B\u0E34\u0E21\u0E30", hex: "#F3F2EE" },
        { name: "\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25\u0E21\u0E47\u0E2D\u0E04\u0E04\u0E48\u0E32", hex: "#7C6252" }
      ],
      sizes: ["S", "M", "L", "XL"],
      stock: 4,
      featured: true,
      bestseller: false,
      isNew: true,
      active: true,
      createdAt: "2026-12-01T08:00:00.000Z",
      updatedAt: now
    },
    {
      id: "prd_cardigan_sky",
      sku: "SS-KN-005",
      name: "\u0E04\u0E32\u0E23\u0E4C\u0E14\u0E34\u0E41\u0E01\u0E19\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E42\u0E21\u0E41\u0E2E\u0E23\u0E4C \u0E2A\u0E35\u0E1F\u0E49\u0E32\u0E2D\u0E48\u0E2D\u0E19",
      categoryId: catKnit,
      price: 1690,
      description: "\u0E04\u0E32\u0E23\u0E4C\u0E14\u0E34\u0E41\u0E01\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E02\u0E19\u0E42\u0E21\u0E41\u0E2E\u0E23\u0E4C\u0E19\u0E38\u0E48\u0E21\u0E1F\u0E39\u0E41\u0E15\u0E48\u0E07\u0E01\u0E23\u0E30\u0E14\u0E38\u0E21\u0E25\u0E32\u0E22\u0E01\u0E23\u0E30\u0E2A\u0E35\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25 \u0E43\u0E2B\u0E49\u0E25\u0E38\u0E04\u0E25\u0E30\u0E21\u0E38\u0E19\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19 \u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E43\u0E2A\u0E48\u0E40\u0E14\u0E35\u0E48\u0E22\u0E27\u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E27\u0E21\u0E17\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E40\u0E0A\u0E34\u0E49\u0E15\u0E41\u0E25\u0E30\u0E40\u0E14\u0E23\u0E2A\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E25\u0E07\u0E15\u0E31\u0E27",
      material: "Brushed Mohair 35% \xB7 Wool 25% \xB7 Nylon 40%",
      care: "\u0E0B\u0E31\u0E01\u0E21\u0E37\u0E2D\u0E14\u0E49\u0E27\u0E22\u0E19\u0E49\u0E33\u0E40\u0E22\u0E47\u0E19 \u0E2B\u0E49\u0E32\u0E21\u0E1A\u0E34\u0E14 \u0E15\u0E32\u0E01\u0E23\u0E32\u0E1A\u0E1A\u0E19\u0E1C\u0E49\u0E32\u0E02\u0E19\u0E2B\u0E19\u0E39\u0E41\u0E2B\u0E49\u0E07",
      imageUrl: "/src/assets/images/product_cardigan_blue_1798423092990.jpg",
      colors: [
        { name: "\u0E1F\u0E49\u0E32\u0E1E\u0E32\u0E27\u0E40\u0E14\u0E2D\u0E23\u0E4C", hex: "#9FC0D8" },
        { name: "\u0E04\u0E23\u0E35\u0E21\u0E19\u0E49\u0E33\u0E19\u0E21", hex: "#EFE8DB" }
      ],
      sizes: ["S", "M", "L"],
      stock: 15,
      featured: true,
      bestseller: false,
      isNew: true,
      active: true,
      createdAt: "2026-12-08T08:00:00.000Z",
      updatedAt: now
    },
    {
      id: "prd_coat_winter_set",
      sku: "SS-CT-006",
      name: "\u0E42\u0E04\u0E49\u0E17\u0E27\u0E39\u0E25\u0E17\u0E23\u0E07\u0E22\u0E32\u0E27 \u0E2A\u0E35\u0E04\u0E23\u0E35\u0E21\u0E21\u0E34\u0E19\u0E34\u0E21\u0E2D\u0E25 (\u0E23\u0E38\u0E48\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29)",
      categoryId: catCoat,
      price: 3890,
      compareAtPrice: 4590,
      description: "\u0E42\u0E04\u0E49\u0E17\u0E27\u0E39\u0E25\u0E22\u0E32\u0E27\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E02\u0E48\u0E32\u0E2A\u0E35\u0E04\u0E23\u0E35\u0E21\u0E19\u0E27\u0E25\u0E14\u0E35\u0E44\u0E0B\u0E19\u0E4C\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E2B\u0E23\u0E39 \u0E2A\u0E27\u0E21\u0E17\u0E31\u0E1A\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E2B\u0E19\u0E32\u0E44\u0E14\u0E49\u0E44\u0E21\u0E48\u0E2D\u0E36\u0E14\u0E2D\u0E31\u0E14 \u0E15\u0E31\u0E14\u0E40\u0E22\u0E47\u0E1A\u0E1B\u0E23\u0E30\u0E13\u0E35\u0E15\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E02\u0E49\u0E32\u0E07\u0E25\u0E36\u0E01\u0E01\u0E31\u0E19\u0E2B\u0E19\u0E32\u0E27 \u0E1C\u0E25\u0E34\u0E15\u0E08\u0E33\u0E19\u0E27\u0E19\u0E08\u0E33\u0E01\u0E31\u0E14\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E24\u0E14\u0E39\u0E01\u0E32\u0E25",
      material: "Fine Virgin Wool 80% \xB7 Cashmere 20%",
      care: "\u0E0B\u0E31\u0E01\u0E41\u0E2B\u0E49\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E40\u0E01\u0E47\u0E1A\u0E43\u0E19\u0E16\u0E38\u0E07\u0E04\u0E25\u0E38\u0E21\u0E1C\u0E49\u0E32\u0E1D\u0E49\u0E32\u0E22\u0E23\u0E30\u0E1A\u0E32\u0E22\u0E2D\u0E32\u0E01\u0E32\u0E28",
      imageUrl: "/src/assets/images/hero_winter_collection_1798423089565.jpg",
      colors: [
        { name: "\u0E04\u0E23\u0E35\u0E21\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19", hex: "#EAE2D6" },
        { name: "\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25\u0E40\u0E2D\u0E34\u0E23\u0E4C\u0E18", hex: "#684F3F" }
      ],
      sizes: ["S", "M", "L"],
      stock: 3,
      featured: false,
      bestseller: true,
      isNew: true,
      active: true,
      createdAt: "2026-12-12T08:00:00.000Z",
      updatedAt: now
    }
  ];
  const promotions = [
    {
      id: "prm_winter15",
      code: "WINTER15",
      title: "\u0E15\u0E49\u0E2D\u0E19\u0E23\u0E31\u0E1A\u0E25\u0E21\u0E2B\u0E19\u0E32\u0E27 \u0E25\u0E14 15%",
      description: "\u0E23\u0E31\u0E1A\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14 15% \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E0A\u0E49\u0E2D\u0E1B\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E01\u0E31\u0E19\u0E2B\u0E19\u0E32\u0E27\u0E04\u0E23\u0E1A \u0E3F2,000 \u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 \u0E3F600",
      discountType: "percent",
      discountValue: 15,
      minSpend: 2e3,
      maxDiscount: 600,
      usageLimit: 200,
      usedCount: 28,
      startDate: "2026-11-01",
      endDate: "2027-02-28",
      active: true,
      createdAt: now
    },
    {
      id: "prm_sunsun200",
      code: "SUNSUN200",
      title: "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E1E\u0E34\u0E40\u0E28\u0E29 \u0E3F200",
      description: "\u0E25\u0E14\u0E17\u0E31\u0E19\u0E17\u0E35 \u0E3F200 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D\u0E02\u0E31\u0E49\u0E19\u0E15\u0E48\u0E33 \u0E3F1,500 \u0E17\u0E38\u0E01\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32",
      discountType: "fixed",
      discountValue: 200,
      minSpend: 1500,
      usageLimit: 150,
      usedCount: 19,
      startDate: "2026-11-15",
      endDate: "2027-03-31",
      active: true,
      createdAt: now
    },
    {
      id: "prm_first10",
      code: "COZY10",
      title: "\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E0B\u0E31\u0E19\u0E0B\u0E31\u0E19 \u0E25\u0E14 10%",
      description: "\u0E25\u0E14 10% \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E21\u0E35\u0E22\u0E2D\u0E14\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D\u0E04\u0E23\u0E1A \u0E3F1,000 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E31\u0E49\u0E19\u0E15\u0E48\u0E33\u0E08\u0E33\u0E19\u0E27\u0E19\u0E0A\u0E34\u0E49\u0E19",
      discountType: "percent",
      discountValue: 10,
      minSpend: 1e3,
      maxDiscount: 400,
      usageLimit: 500,
      usedCount: 41,
      startDate: "2026-10-01",
      endDate: "2027-04-30",
      active: true,
      createdAt: now
    }
  ];
  const makeSampleMember = (id, name, email, phone, address, createdAt) => {
    const { hash, salt } = hashPassword(crypto2.randomBytes(24).toString("hex"));
    return {
      id,
      name,
      email,
      phone,
      role: "member",
      address,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt,
      updatedAt: createdAt
    };
  };
  const users = [
    makeSampleMember(
      "usr_sample_1",
      "\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E0A\u0E19\u0E01 \u0E27\u0E31\u0E12\u0E19\u0E32",
      "pimchanok.sample@sunsun.local",
      "081-452-8891",
      "45/8 \u0E0B\u0E2D\u0E22\u0E2A\u0E38\u0E02\u0E38\u0E21\u0E27\u0E34\u0E17 55 \u0E41\u0E02\u0E27\u0E07\u0E04\u0E25\u0E2D\u0E07\u0E15\u0E31\u0E19\u0E40\u0E2B\u0E19\u0E37\u0E2D \u0E40\u0E02\u0E15\u0E27\u0E31\u0E12\u0E19\u0E32 \u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E2F 10110",
      "2026-10-14T10:15:00.000Z"
    ),
    makeSampleMember(
      "usr_sample_2",
      "\u0E13\u0E31\u0E10\u0E1E\u0E07\u0E28\u0E4C \u0E28\u0E23\u0E35\u0E40\u0E08\u0E23\u0E34\u0E0D",
      "nattapong.sample@sunsun.local",
      "089-720-3345",
      "128 \u0E16\u0E19\u0E19\u0E2B\u0E49\u0E27\u0E22\u0E41\u0E01\u0E49\u0E27 \u0E15\u0E33\u0E1A\u0E25\u0E0A\u0E49\u0E32\u0E07\u0E40\u0E1C\u0E37\u0E2D\u0E01 \u0E2D\u0E33\u0E40\u0E20\u0E2D\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E40\u0E0A\u0E35\u0E22\u0E07\u0E43\u0E2B\u0E21\u0E48 50300",
      "2026-11-02T14:20:00.000Z"
    ),
    makeSampleMember(
      "usr_sample_3",
      "\u0E01\u0E19\u0E01\u0E27\u0E23\u0E23\u0E13 \u0E18\u0E19\u0E32\u0E01\u0E38\u0E25",
      "kanokwan.sample@sunsun.local",
      "086-901-6712",
      "92 \u0E16\u0E19\u0E19\u0E21\u0E34\u0E15\u0E23\u0E20\u0E32\u0E1E \u0E15\u0E33\u0E1A\u0E25\u0E43\u0E19\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E2D\u0E33\u0E40\u0E20\u0E2D\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E02\u0E2D\u0E19\u0E41\u0E01\u0E48\u0E19 40000",
      "2026-11-26T09:40:00.000Z"
    )
  ];
  const orders = [
    {
      id: "ord_seed_1",
      orderNumber: "SS261001",
      userId: "usr_sample_1",
      customerName: "\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E0A\u0E19\u0E01 \u0E27\u0E31\u0E12\u0E19\u0E32",
      customerEmail: "pimchanok.sample@sunsun.local",
      items: [
        {
          productId: "prd_coat_camel",
          name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E42\u0E04\u0E49\u0E17\u0E27\u0E39\u0E25\u0E01\u0E23\u0E30\u0E14\u0E38\u0E21\u0E2A\u0E2D\u0E07\u0E41\u0E16\u0E27 \u0E2A\u0E35\u0E04\u0E32\u0E40\u0E21\u0E25",
          sku: "SS-CT-003",
          imageUrl: "/src/assets/images/product_coat_camel_1798423091438.jpg",
          color: "\u0E04\u0E32\u0E40\u0E21\u0E25",
          size: "M",
          unitPrice: 3490,
          quantity: 1,
          lineTotal: 3490
        },
        {
          productId: "prd_knit_cocoa",
          name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E16\u0E31\u0E01\u0E25\u0E32\u0E22\u0E40\u0E04\u0E40\u0E1A\u0E34\u0E25 \u0E2A\u0E35\u0E42\u0E01\u0E42\u0E01\u0E49",
          sku: "SS-KN-002",
          imageUrl: "/src/assets/images/product_knit_brown_1798423088090.jpg",
          color: "\u0E42\u0E01\u0E42\u0E01\u0E49",
          size: "M",
          unitPrice: 1490,
          quantity: 1,
          lineTotal: 1490
        }
      ],
      subtotal: 4980,
      discountAmount: 600,
      shippingFee: 0,
      total: 4380,
      promotionCode: "WINTER15",
      shippingName: "\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E0A\u0E19\u0E01 \u0E27\u0E31\u0E12\u0E19\u0E32",
      shippingPhone: "081-452-8891",
      shippingAddress: "45/8 \u0E0B\u0E2D\u0E22\u0E2A\u0E38\u0E02\u0E38\u0E21\u0E27\u0E34\u0E17 55 \u0E41\u0E02\u0E27\u0E07\u0E04\u0E25\u0E2D\u0E07\u0E15\u0E31\u0E19\u0E40\u0E2B\u0E19\u0E37\u0E2D \u0E40\u0E02\u0E15\u0E27\u0E31\u0E12\u0E19\u0E32 \u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E2F",
      shippingPostalCode: "10110",
      paymentMethod: "qr_promptpay",
      paymentReference: "PP-20261028-4419",
      paymentNote: "\u0E0A\u0E33\u0E23\u0E30\u0E1C\u0E48\u0E32\u0E19 PromptPay \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22",
      status: "delivered",
      statusHistory: [
        { status: "pending_payment", note: "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D", at: "2026-10-28T09:10:00.000Z", by: "\u0E23\u0E30\u0E1A\u0E1A" },
        { status: "paid", note: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E22\u0E2D\u0E14\u0E0A\u0E33\u0E23\u0E30\u0E41\u0E25\u0E49\u0E27", at: "2026-10-28T09:45:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" },
        { status: "shipping", note: "\u0E08\u0E31\u0E14\u0E2A\u0E48\u0E07\u0E1C\u0E48\u0E32\u0E19 Kerry Express", at: "2026-10-29T10:00:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" },
        { status: "delivered", note: "\u0E25\u0E39\u0E01\u0E04\u0E49\u0E32\u0E23\u0E31\u0E1A\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E41\u0E25\u0E49\u0E27", at: "2026-10-31T15:30:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" }
      ],
      createdAt: "2026-10-28T09:10:00.000Z",
      updatedAt: "2026-10-31T15:30:00.000Z"
    },
    {
      id: "ord_seed_2",
      orderNumber: "SS261102",
      userId: "usr_sample_2",
      customerName: "\u0E13\u0E31\u0E10\u0E1E\u0E07\u0E28\u0E4C \u0E28\u0E23\u0E35\u0E40\u0E08\u0E23\u0E34\u0E0D",
      customerEmail: "nattapong.sample@sunsun.local",
      items: [
        {
          productId: "prd_hoodie_cream",
          name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2E\u0E39\u0E49\u0E14\u0E1F\u0E25\u0E35\u0E0B\u0E42\u0E2D\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E44\u0E0B\u0E2A\u0E4C \u0E2A\u0E35\u0E04\u0E23\u0E35\u0E21",
          sku: "SS-HD-001",
          imageUrl: "/src/assets/images/product_hoodie_cream_1798423091204.jpg",
          color: "\u0E04\u0E23\u0E35\u0E21\u0E19\u0E21",
          size: "L",
          unitPrice: 1190,
          quantity: 2,
          lineTotal: 2380
        },
        {
          productId: "prd_jacket_frost",
          name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E08\u0E47\u0E01\u0E40\u0E01\u0E47\u0E15\u0E14\u0E32\u0E27\u0E19\u0E4C\u0E1E\u0E31\u0E1F\u0E40\u0E1F\u0E2D\u0E23\u0E4C \u0E2A\u0E35\u0E1F\u0E49\u0E32\u0E44\u0E2D\u0E0B\u0E4C",
          sku: "SS-JK-004",
          imageUrl: "/src/assets/images/product_jacket_lightblue_1798423092956.jpg",
          color: "\u0E1F\u0E49\u0E32\u0E44\u0E2D\u0E0B\u0E4C",
          size: "L",
          unitPrice: 2590,
          quantity: 1,
          lineTotal: 2590
        }
      ],
      subtotal: 4970,
      discountAmount: 200,
      shippingFee: 0,
      total: 4770,
      promotionCode: "SUNSUN200",
      shippingName: "\u0E13\u0E31\u0E10\u0E1E\u0E07\u0E28\u0E4C \u0E28\u0E23\u0E35\u0E40\u0E08\u0E23\u0E34\u0E0D",
      shippingPhone: "089-720-3345",
      shippingAddress: "128 \u0E16\u0E19\u0E19\u0E2B\u0E49\u0E27\u0E22\u0E41\u0E01\u0E49\u0E27 \u0E15\u0E33\u0E1A\u0E25\u0E0A\u0E49\u0E32\u0E07\u0E40\u0E1C\u0E37\u0E2D\u0E01 \u0E2D\u0E33\u0E40\u0E20\u0E2D\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E40\u0E0A\u0E35\u0E22\u0E07\u0E43\u0E2B\u0E21\u0E48",
      shippingPostalCode: "50300",
      paymentMethod: "bank_transfer",
      paymentReference: "KB-20261119-8812",
      paymentNote: "\u0E42\u0E2D\u0E19\u0E40\u0E07\u0E34\u0E19\u0E1C\u0E48\u0E32\u0E19 KBank",
      status: "delivered",
      statusHistory: [
        { status: "pending_payment", note: "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D", at: "2026-11-19T11:20:00.000Z", by: "\u0E23\u0E30\u0E1A\u0E1A" },
        { status: "paid", note: "\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E01\u0E32\u0E23\u0E42\u0E2D\u0E19\u0E40\u0E07\u0E34\u0E19", at: "2026-11-19T12:05:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" },
        { status: "delivered", note: "\u0E08\u0E31\u0E14\u0E2A\u0E48\u0E07\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08", at: "2026-11-21T16:40:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" }
      ],
      createdAt: "2026-11-19T11:20:00.000Z",
      updatedAt: "2026-11-21T16:40:00.000Z"
    },
    {
      id: "ord_seed_3",
      orderNumber: "SS261203",
      userId: "usr_sample_3",
      customerName: "\u0E01\u0E19\u0E01\u0E27\u0E23\u0E23\u0E13 \u0E18\u0E19\u0E32\u0E01\u0E38\u0E25",
      customerEmail: "kanokwan.sample@sunsun.local",
      items: [
        {
          productId: "prd_cardigan_sky",
          name: "\u0E04\u0E32\u0E23\u0E4C\u0E14\u0E34\u0E41\u0E01\u0E19\u0E44\u0E2B\u0E21\u0E1E\u0E23\u0E21\u0E42\u0E21\u0E41\u0E2E\u0E23\u0E4C \u0E2A\u0E35\u0E1F\u0E49\u0E32\u0E2D\u0E48\u0E2D\u0E19",
          sku: "SS-KN-005",
          imageUrl: "/src/assets/images/product_cardigan_blue_1798423092990.jpg",
          color: "\u0E1F\u0E49\u0E32\u0E1E\u0E32\u0E27\u0E40\u0E14\u0E2D\u0E23\u0E4C",
          size: "S",
          unitPrice: 1690,
          quantity: 1,
          lineTotal: 1690
        },
        {
          productId: "prd_coat_winter_set",
          name: "\u0E42\u0E04\u0E49\u0E17\u0E27\u0E39\u0E25\u0E17\u0E23\u0E07\u0E22\u0E32\u0E27 \u0E2A\u0E35\u0E04\u0E23\u0E35\u0E21\u0E21\u0E34\u0E19\u0E34\u0E21\u0E2D\u0E25 (\u0E23\u0E38\u0E48\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29)",
          sku: "SS-CT-006",
          imageUrl: "/src/assets/images/hero_winter_collection_1798423089565.jpg",
          color: "\u0E04\u0E23\u0E35\u0E21\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19",
          size: "S",
          unitPrice: 3890,
          quantity: 1,
          lineTotal: 3890
        }
      ],
      subtotal: 5580,
      discountAmount: 400,
      shippingFee: 0,
      total: 5180,
      promotionCode: "COZY10",
      shippingName: "\u0E01\u0E19\u0E01\u0E27\u0E23\u0E23\u0E13 \u0E18\u0E19\u0E32\u0E01\u0E38\u0E25",
      shippingPhone: "086-901-6712",
      shippingAddress: "92 \u0E16\u0E19\u0E19\u0E21\u0E34\u0E15\u0E23\u0E20\u0E32\u0E1E \u0E15\u0E33\u0E1A\u0E25\u0E43\u0E19\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E2D\u0E33\u0E40\u0E20\u0E2D\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E02\u0E2D\u0E19\u0E41\u0E01\u0E48\u0E19",
      shippingPostalCode: "40000",
      paymentMethod: "qr_promptpay",
      paymentReference: "PP-20261215-9910",
      status: "shipping",
      statusHistory: [
        { status: "pending_payment", note: "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D", at: "2026-12-15T08:05:00.000Z", by: "\u0E23\u0E30\u0E1A\u0E1A" },
        { status: "paid", note: "\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08", at: "2026-12-15T08:30:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" },
        { status: "shipping", note: "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E19\u0E33\u0E2A\u0E48\u0E07\u0E1E\u0E31\u0E2A\u0E14\u0E38", at: "2026-12-16T09:15:00.000Z", by: "\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" }
      ],
      createdAt: "2026-12-15T08:05:00.000Z",
      updatedAt: "2026-12-16T09:15:00.000Z"
    },
    {
      id: "ord_seed_4",
      orderNumber: "SS261204",
      userId: "usr_sample_1",
      customerName: "\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E0A\u0E19\u0E01 \u0E27\u0E31\u0E12\u0E19\u0E32",
      customerEmail: "pimchanok.sample@sunsun.local",
      items: [
        {
          productId: "prd_hoodie_cream",
          name: "\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2E\u0E39\u0E49\u0E14\u0E1F\u0E25\u0E35\u0E0B\u0E42\u0E2D\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E44\u0E0B\u0E2A\u0E4C \u0E2A\u0E35\u0E04\u0E23\u0E35\u0E21",
          sku: "SS-HD-001",
          imageUrl: "/src/assets/images/product_hoodie_cream_1798423091204.jpg",
          color: "\u0E1F\u0E49\u0E32\u0E2B\u0E21\u0E2D\u0E01",
          size: "M",
          unitPrice: 1190,
          quantity: 1,
          lineTotal: 1190
        }
      ],
      subtotal: 1190,
      discountAmount: 0,
      shippingFee: 60,
      total: 1250,
      shippingName: "\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E0A\u0E19\u0E01 \u0E27\u0E31\u0E12\u0E19\u0E32",
      shippingPhone: "081-452-8891",
      shippingAddress: "45/8 \u0E0B\u0E2D\u0E22\u0E2A\u0E38\u0E02\u0E38\u0E21\u0E27\u0E34\u0E17 55 \u0E41\u0E02\u0E27\u0E07\u0E04\u0E25\u0E2D\u0E07\u0E15\u0E31\u0E19\u0E40\u0E2B\u0E19\u0E37\u0E2D \u0E40\u0E02\u0E15\u0E27\u0E31\u0E12\u0E19\u0E32 \u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E2F",
      shippingPostalCode: "10110",
      paymentMethod: "bank_transfer",
      status: "pending_payment",
      statusHistory: [
        { status: "pending_payment", note: "\u0E23\u0E2D\u0E01\u0E32\u0E23\u0E41\u0E08\u0E49\u0E07\u0E42\u0E2D\u0E19\u0E40\u0E07\u0E34\u0E19\u0E08\u0E32\u0E01\u0E25\u0E39\u0E01\u0E04\u0E49\u0E32", at: "2026-12-24T13:10:00.000Z", by: "\u0E23\u0E30\u0E1A\u0E1A" }
      ],
      createdAt: "2026-12-24T13:10:00.000Z",
      updatedAt: "2026-12-24T13:10:00.000Z"
    }
  ];
  return {
    users,
    sessions: [],
    categories,
    products,
    promotions,
    carts: [],
    orders,
    orderSeq: 1205,
    storeInfo: SEED_STORE_INFO,
    meta: {
      version: 1,
      adminClaimed: false,
      updatedAt: now
    }
  };
}
var cachedDb = null;
function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function loadDb() {
  if (cachedDb) return cachedDb;
  try {
    ensureDir();
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
        const now = Date.now();
        parsed.sessions = (parsed.sessions || []).filter((s) => Date.parse(s.expiresAt) > now);
        cachedDb = parsed;
        return cachedDb;
      }
    }
  } catch (err) {
    console.warn("Could not read DB file, using fresh seed:", err);
  }
  cachedDb = createSeedDatabase();
  saveDb(cachedDb);
  return cachedDb;
}
function saveDb(db) {
  db.meta.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  cachedDb = db;
  try {
    ensureDir();
    const tmpFile = `${DB_FILE}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmpFile, DB_FILE);
  } catch (err) {
    console.warn("Persistent write unavailable (keeping in-memory state):", err);
  }
}
function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    address: user.address,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// src/types.ts
var ORDER_STATUS_LABELS = {
  pending_payment: "\u0E23\u0E2D\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19",
  paid: "\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19\u0E41\u0E25\u0E49\u0E27",
  shipping: "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E08\u0E31\u0E14\u0E2A\u0E48\u0E07",
  delivered: "\u0E08\u0E31\u0E14\u0E2A\u0E48\u0E07\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08",
  cancelled: "\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01"
};
var PAYMENT_METHOD_LABELS = {
  bank_transfer: "\u0E42\u0E2D\u0E19\u0E40\u0E07\u0E34\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E18\u0E19\u0E32\u0E04\u0E32\u0E23",
  qr_promptpay: "QR Payment (\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E1E\u0E22\u0E4C)",
  cod: "\u0E40\u0E01\u0E47\u0E1A\u0E40\u0E07\u0E34\u0E19\u0E1B\u0E25\u0E32\u0E22\u0E17\u0E32\u0E07"
};

// server/app.ts
var SESSION_TTL_MS = 1e3 * 60 * 60 * 24 * 7;
var app = express();
app.use(express.json({ limit: "1mb" }));
loadDb();
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
function issueSession(userId, role) {
  const db = loadDb();
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const now = /* @__PURE__ */ new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);
  db.sessions = db.sessions.filter((s) => Date.parse(s.expiresAt) > now.getTime());
  db.sessions.push({
    tokenHash,
    userId,
    role,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString()
  });
  saveDb(db);
  return token;
}
function getEnvAdminUser() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    id: "usr_env_admin",
    name: "\u0E40\u0E08\u0E49\u0E32\u0E02\u0E2D\u0E07\u0E23\u0E49\u0E32\u0E19\u0E0B\u0E31\u0E19\u0E0B\u0E31\u0E19",
    email: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    phone: "-",
    role: "admin",
    address: "",
    createdAt: now,
    updatedAt: now
  };
}
function resolveSession(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = hashSessionToken(rawToken);
  const db = loadDb();
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;
  if (Date.parse(session.expiresAt) <= Date.now()) {
    db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
    saveDb(db);
    return null;
  }
  if (session.userId === "usr_env_admin" && isEnvAdminConfigured()) {
    return { user: getEnvAdminUser(), role: "admin", tokenHash };
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) return null;
  return { user: sanitizeUser(user), role: user.role, tokenHash };
}
function requireAuth(req, res, next) {
  const resolved = resolveSession(req);
  if (!resolved) {
    res.status(401).json({ error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23" });
    return;
  }
  req.authUser = resolved.user;
  req.authRole = resolved.role;
  req.authTokenHash = resolved.tokenHash;
  next();
}
function requireAdmin(req, res, next) {
  const resolved = resolveSession(req);
  if (!resolved) {
    res.status(401).json({ error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25" });
    return;
  }
  if (resolved.role !== "admin") {
    res.status(403).json({ error: "\u0E04\u0E38\u0E13\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07\u0E23\u0E30\u0E1A\u0E1A\u0E2B\u0E25\u0E31\u0E07\u0E1A\u0E49\u0E32\u0E19\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19" });
    return;
  }
  req.authUser = resolved.user;
  req.authRole = resolved.role;
  req.authTokenHash = resolved.tokenHash;
  next();
}
function computePromotionDiscount(promo, subtotal) {
  if (!promo.active) {
    return { valid: false, reason: "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E19\u0E35\u0E49\u0E1B\u0E34\u0E14\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E41\u0E25\u0E49\u0E27", discount: 0 };
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  if (promo.startDate && today < promo.startDate) {
    return { valid: false, reason: "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E19\u0E35\u0E49\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E36\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E44\u0E14\u0E49", discount: 0 };
  }
  if (promo.endDate && today > promo.endDate) {
    return { valid: false, reason: "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E19\u0E35\u0E49\u0E2B\u0E21\u0E14\u0E2D\u0E32\u0E22\u0E38\u0E41\u0E25\u0E49\u0E27", discount: 0 };
  }
  if (promo.usageLimit > 0 && promo.usedCount >= promo.usageLimit) {
    return { valid: false, reason: "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E19\u0E35\u0E49\u0E16\u0E39\u0E01\u0E43\u0E0A\u0E49\u0E04\u0E23\u0E1A\u0E08\u0E33\u0E19\u0E27\u0E19\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E41\u0E25\u0E49\u0E27", discount: 0 };
  }
  if (subtotal < promo.minSpend) {
    return {
      valid: false,
      reason: `\u0E22\u0E2D\u0E14\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D\u0E02\u0E31\u0E49\u0E19\u0E15\u0E48\u0E33 \u0E3F${promo.minSpend.toLocaleString("th-TH")} \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E0A\u0E49\u0E42\u0E04\u0E49\u0E14\u0E19\u0E35\u0E49`,
      discount: 0
    };
  }
  let discount = promo.discountType === "percent" ? Math.round(subtotal * promo.discountValue / 100) : Math.round(promo.discountValue);
  if (promo.discountType === "percent" && promo.maxDiscount && promo.maxDiscount > 0) {
    discount = Math.min(discount, promo.maxDiscount);
  }
  discount = Math.min(discount, subtotal);
  return { valid: true, discount: Math.max(0, discount) };
}
function getMemberCart(userId) {
  const db = loadDb();
  const cart = db.carts.find((c) => c.userId === userId);
  if (!cart) return [];
  return cart.items.filter((item) => db.products.some((p) => p.id === item.productId && p.active));
}
function validateAndSanitizeCart(items) {
  const db = loadDb();
  const merged = /* @__PURE__ */ new Map();
  for (const raw of items) {
    const product = db.products.find((p) => p.id === raw.productId && p.active);
    if (!product || product.stock <= 0) continue;
    const qty = Math.max(1, Math.min(Math.floor(Number(raw.quantity) || 1), product.stock));
    const color = String(raw.color || product.colors[0]?.name || "\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19").slice(0, 60);
    const size = String(raw.size || product.sizes[0] || "M").slice(0, 20);
    const key = `${product.id}__${color}__${size}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + qty, product.stock);
    } else {
      merged.set(key, { productId: product.id, color, size, quantity: qty });
    }
  }
  return Array.from(merged.values());
}
var registerSchema = z.object({
  name: z.string().trim().min(2, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25").max(120),
  email: z.string().trim().email("\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07").max(160),
  phone: z.string().trim().min(8, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23\u0E28\u0E31\u0E1E\u0E17\u0E4C\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07").max(30),
  password: z.string().min(6, "\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E15\u0E49\u0E2D\u0E07\u0E21\u0E35\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 6 \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23").max(128),
  address: z.string().trim().max(500).optional()
});
var loginSchema = z.object({
  email: z.string().trim().email("\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07").max(160),
  password: z.string().min(1, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19").max(128)
});
var updateProfileSchema = z.object({
  name: z.string().trim().min(2, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25").max(120),
  phone: z.string().trim().min(8, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23\u0E28\u0E31\u0E1E\u0E17\u0E4C").max(30),
  address: z.string().trim().max(500).default("")
});
var cartItemSchema = z.object({
  productId: z.string().min(1).max(80),
  color: z.string().min(1).max(60),
  size: z.string().min(1).max(20),
  quantity: z.number().int().min(1).max(99)
});
var createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1, "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E43\u0E19\u0E15\u0E30\u0E01\u0E23\u0E49\u0E32").max(50),
  promotionCode: z.string().trim().max(40).optional(),
  shippingName: z.string().trim().min(2, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E0A\u0E37\u0E48\u0E2D\u0E1C\u0E39\u0E49\u0E23\u0E31\u0E1A").max(120),
  shippingPhone: z.string().trim().min(8, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23\u0E28\u0E31\u0E1E\u0E17\u0E4C\u0E1C\u0E39\u0E49\u0E23\u0E31\u0E1A").max(30),
  shippingAddress: z.string().trim().min(8, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E08\u0E31\u0E14\u0E2A\u0E48\u0E07\u0E43\u0E2B\u0E49\u0E04\u0E23\u0E1A\u0E16\u0E49\u0E27\u0E19").max(500),
  shippingPostalCode: z.string().trim().regex(/^\d{5}$/, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E23\u0E2B\u0E31\u0E2A\u0E44\u0E1B\u0E23\u0E29\u0E13\u0E35\u0E22\u0E4C 5 \u0E2B\u0E25\u0E31\u0E01"),
  paymentMethod: z.enum(["bank_transfer", "qr_promptpay", "cod"]),
  paymentReference: z.string().trim().max(100).optional(),
  paymentNote: z.string().trim().max(240).optional()
});
var productSchema = z.object({
  sku: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(160),
  categoryId: z.string().trim().min(1).max(80),
  price: z.number().finite().min(1).max(1e6),
  compareAtPrice: z.number().finite().min(0).max(1e6).optional().nullable(),
  description: z.string().trim().min(4).max(2e3),
  material: z.string().trim().max(300).default(""),
  care: z.string().trim().max(300).default(""),
  imageUrl: z.string().trim().min(1).max(600),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(50), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).min(1).max(10),
  sizes: z.array(z.string().trim().min(1).max(16)).min(1).max(10),
  stock: z.number().int().min(0).max(1e5),
  featured: z.boolean().default(false),
  bestseller: z.boolean().default(false),
  isNew: z.boolean().default(false),
  active: z.boolean().default(true)
});
var categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(60).regex(/^[a-z0-9-]+$/i, "Slug \u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E41\u0E25\u0E30\u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07"),
  description: z.string().trim().max(300).default(""),
  sortOrder: z.number().int().min(0).max(999).default(1)
});
var promotionSchema = z.object({
  code: z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9_-]+$/, "\u0E42\u0E04\u0E49\u0E14\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30 A-Z, 0-9, _ \u0E41\u0E25\u0E30 -"),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).default(""),
  discountType: z.enum(["percent", "fixed"]),
  discountValue: z.number().finite().min(1).max(1e5),
  minSpend: z.number().finite().min(0).max(1e6).default(0),
  maxDiscount: z.number().finite().min(0).max(1e6).optional().nullable(),
  usageLimit: z.number().int().min(0).max(1e6).default(0),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  active: z.boolean().default(true)
});
var adminMemberCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(8).max(30),
  password: z.string().min(6).max(128),
  address: z.string().trim().max(500).default("")
});
var adminMemberUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(30),
  address: z.string().trim().max(500).default(""),
  newPassword: z.string().min(6).max(128).optional().or(z.literal(""))
});
function handleZodError(res, parsed) {
  const first = parsed.error.issues[0];
  res.status(400).json({ error: first?.message || "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E17\u0E35\u0E48\u0E01\u0E23\u0E2D\u0E01\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" });
}
app.get("/api/store", (_req, res) => {
  const db = loadDb();
  res.json(db.storeInfo);
});
app.get("/api/categories", (_req, res) => {
  const db = loadDb();
  const sorted = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  res.json(sorted);
});
app.get("/api/products", (req, res) => {
  const db = loadDb();
  const q = String(req.query.q || "").trim().toLowerCase();
  const categoryId = String(req.query.categoryId || "").trim();
  const tag = String(req.query.tag || "").trim();
  const sort = String(req.query.sort || "featured").trim();
  let list = db.products.filter((p) => p.active);
  if (categoryId && categoryId !== "all") {
    list = list.filter((p) => p.categoryId === categoryId);
  }
  if (tag === "featured") {
    list = list.filter((p) => p.featured);
  } else if (tag === "bestseller") {
    list = list.filter((p) => p.bestseller);
  } else if (tag === "new") {
    list = list.filter((p) => p.isNew);
  }
  if (q) {
    list = list.filter((p) => {
      const cat = db.categories.find((c) => c.id === p.categoryId);
      return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (cat?.name.toLowerCase().includes(q) ?? false);
    });
  }
  if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "newest") list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else list.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller));
  res.json(list);
});
app.get("/api/products/:id", (req, res) => {
  const db = loadDb();
  const product = db.products.find((p) => p.id === req.params.id && p.active);
  if (!product) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23" });
    return;
  }
  res.json(product);
});
app.get("/api/promotions", (_req, res) => {
  const db = loadDb();
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const activePromos = db.promotions.filter((p) => p.active && (!p.endDate || p.endDate >= today));
  res.json(activePromos);
});
app.post("/api/promotions/validate", (req, res) => {
  const code = String(req.body?.code || "").trim().toUpperCase();
  const subtotal = Number(req.body?.subtotal || 0);
  if (!code) {
    res.status(400).json({ error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14" });
    return;
  }
  const db = loadDb();
  const promo = db.promotions.find((p) => p.code.toUpperCase() === code);
  if (!promo) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E19\u0E35\u0E49\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A" });
    return;
  }
  const check = computePromotionDiscount(promo, subtotal);
  if (!check.valid) {
    res.status(400).json({ error: check.reason || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E43\u0E0A\u0E49\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49" });
    return;
  }
  res.json({
    code: promo.code,
    title: promo.title,
    discountAmount: check.discount
  });
});
app.post("/api/auth/register", (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const email = parsed.data.email.toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E19\u0E35\u0E49\u0E16\u0E39\u0E01\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E41\u0E25\u0E49\u0E27 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E43\u0E0A\u0E49\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E2D\u0E37\u0E48\u0E19" });
    return;
  }
  if (isEnvAdminConfigured() && safeEqualString(email, (process.env.ADMIN_EMAIL || "").trim().toLowerCase())) {
    res.status(409).json({ error: "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E21\u0E31\u0E04\u0E23\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E17\u0E31\u0E48\u0E27\u0E44\u0E1B\u0E44\u0E14\u0E49" });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { hash, salt } = hashPassword(parsed.data.password);
  const newUser = {
    id: generateId("usr"),
    name: parsed.data.name,
    email,
    phone: parsed.data.phone,
    role: "member",
    address: parsed.data.address || "",
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now
  };
  db.users.push(newUser);
  saveDb(db);
  const token = issueSession(newUser.id, "member");
  res.status(201).json({
    token,
    user: sanitizeUser(newUser),
    cart: []
  });
});
app.post("/api/auth/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const email = parsed.data.email.toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === email && u.role === "member");
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
    res.status(401).json({ error: "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" });
    return;
  }
  const token = issueSession(user.id, "member");
  res.json({
    token,
    user: sanitizeUser(user),
    cart: getMemberCart(user.id)
  });
});
app.post("/api/auth/logout", (req, res) => {
  const resolved = resolveSession(req);
  if (resolved) {
    const db = loadDb();
    db.sessions = db.sessions.filter((s) => s.tokenHash !== resolved.tokenHash);
    saveDb(db);
  }
  res.json({ ok: true });
});
app.get("/api/auth/me", requireAuth, (req, res) => {
  const user = req.authUser;
  res.json({
    user,
    cart: user.role === "member" ? getMemberCart(user.id) : []
  });
});
app.patch("/api/auth/me", requireAuth, (req, res) => {
  if (req.authUser.id === "usr_env_admin") {
    res.status(400).json({ error: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E41\u0E01\u0E49\u0E44\u0E02\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E32\u0E01 Environment \u0E44\u0E14\u0E49" });
    return;
  }
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.authUser.id);
  if (!user) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49" });
    return;
  }
  user.name = parsed.data.name;
  user.phone = parsed.data.phone;
  user.address = parsed.data.address;
  user.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDb(db);
  res.json({ user: sanitizeUser(user) });
});
app.get("/api/admin/bootstrap-status", (_req, res) => {
  const db = loadDb();
  const envConfigured = isEnvAdminConfigured();
  const hasDbAdmin = db.users.some((u) => u.role === "admin");
  res.json({
    envConfigured,
    hasAdmin: envConfigured || hasDbAdmin,
    needsSetup: !envConfigured && !hasDbAdmin && !db.meta.adminClaimed
  });
});
app.post("/api/admin/auth/setup", (req, res) => {
  const db = loadDb();
  const envConfigured = isEnvAdminConfigured();
  const hasDbAdmin = db.users.some((u) => u.role === "admin");
  if (envConfigured || hasDbAdmin || db.meta.adminClaimed) {
    res.status(403).json({ error: "\u0E23\u0E30\u0E1A\u0E1A\u0E44\u0E14\u0E49\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34" });
    return;
  }
  const parsed = z.object({
    name: z.string().trim().min(2, "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E0A\u0E37\u0E48\u0E2D\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19").max(120),
    email: z.string().trim().email("\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07").max(160),
    password: z.string().min(8, "\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19\u0E04\u0E27\u0E23\u0E21\u0E35\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 8 \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23").max(128)
  }).safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const email = parsed.data.email.toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E19\u0E35\u0E49\u0E16\u0E39\u0E01\u0E43\u0E0A\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E41\u0E25\u0E49\u0E27 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E43\u0E0A\u0E49\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19\u0E42\u0E14\u0E22\u0E40\u0E09\u0E1E\u0E32\u0E30" });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { hash, salt } = hashPassword(parsed.data.password);
  const adminUser = {
    id: generateId("adm"),
    name: parsed.data.name,
    email,
    phone: "-",
    role: "admin",
    address: "",
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now
  };
  db.users.push(adminUser);
  db.meta.adminClaimed = true;
  saveDb(db);
  const token = issueSession(adminUser.id, "admin");
  res.status(201).json({
    token,
    user: sanitizeUser(adminUser)
  });
});
app.post("/api/admin/auth/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;
  if (isEnvAdminConfigured()) {
    const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD || "";
    if (safeEqualString(email, envEmail) && safeEqualString(password, envPassword)) {
      const adminUser = getEnvAdminUser();
      const token2 = issueSession(adminUser.id, "admin");
      res.json({ token: token2, user: adminUser });
      return;
    }
    res.status(401).json({ error: "\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" });
    return;
  }
  const db = loadDb();
  const admin = db.users.find((u) => u.email.toLowerCase() === email && u.role === "admin");
  if (!admin || !verifyPassword(password, admin.passwordHash, admin.passwordSalt)) {
    res.status(401).json({ error: "\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E39\u0E49\u0E14\u0E39\u0E41\u0E25\u0E23\u0E49\u0E32\u0E19\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" });
    return;
  }
  const token = issueSession(admin.id, "admin");
  res.json({ token, user: sanitizeUser(admin) });
});
app.get("/api/cart", requireAuth, (req, res) => {
  res.json(getMemberCart(req.authUser.id));
});
app.put("/api/cart", requireAuth, (req, res) => {
  const parsed = z.object({ items: z.array(cartItemSchema).max(50) }).safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const sanitized = validateAndSanitizeCart(parsed.data.items);
  const db = loadDb();
  const existing = db.carts.find((c) => c.userId === req.authUser.id);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (existing) {
    existing.items = sanitized;
    existing.updatedAt = now;
  } else {
    db.carts.push({ userId: req.authUser.id, items: sanitized, updatedAt: now });
  }
  saveDb(db);
  res.json(sanitized);
});
app.post("/api/cart/merge", requireAuth, (req, res) => {
  const parsed = z.object({ items: z.array(cartItemSchema).max(50) }).safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const current = getMemberCart(req.authUser.id);
  const merged = validateAndSanitizeCart([...current, ...parsed.data.items]);
  const db = loadDb();
  const existing = db.carts.find((c) => c.userId === req.authUser.id);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (existing) {
    existing.items = merged;
    existing.updatedAt = now;
  } else {
    db.carts.push({ userId: req.authUser.id, items: merged, updatedAt: now });
  }
  saveDb(db);
  res.json(merged);
});
app.get("/api/orders/mine", requireAuth, (req, res) => {
  const db = loadDb();
  const orders = db.orders.filter((o) => o.userId === req.authUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(orders);
});
app.post("/api/orders", requireAuth, (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const user = req.authUser;
  const orderItems = [];
  let subtotal = 0;
  for (const item of parsed.data.items) {
    const product = db.products.find((p) => p.id === item.productId && p.active);
    if (!product) {
      res.status(400).json({ error: "\u0E21\u0E35\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E1A\u0E32\u0E07\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E44\u0E21\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E08\u0E33\u0E2B\u0E19\u0E48\u0E32\u0E22\u0E41\u0E25\u0E49\u0E27" });
      return;
    }
    if (product.stock < item.quantity) {
      res.status(400).json({
        error: `\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32 "${product.name}" \u0E04\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E1E\u0E35\u0E22\u0E07 ${product.stock} \u0E0A\u0E34\u0E49\u0E19`
      });
      return;
    }
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    orderItems.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      imageUrl: product.imageUrl,
      color: item.color,
      size: item.size,
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal
    });
  }
  let discountAmount = 0;
  let appliedPromo;
  const promoCode = (parsed.data.promotionCode || "").trim().toUpperCase();
  if (promoCode) {
    appliedPromo = db.promotions.find((p) => p.code.toUpperCase() === promoCode);
    if (!appliedPromo) {
      res.status(400).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38" });
      return;
    }
    const check = computePromotionDiscount(appliedPromo, subtotal);
    if (!check.valid) {
      res.status(400).json({ error: check.reason || "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E44\u0E14\u0E49" });
      return;
    }
    discountAmount = check.discount;
  }
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee = afterDiscount >= db.storeInfo.freeShippingThreshold ? 0 : db.storeInfo.shippingFee;
  const total = afterDiscount + shippingFee;
  for (const line of orderItems) {
    const prod = db.products.find((p) => p.id === line.productId);
    if (prod) prod.stock = Math.max(0, prod.stock - line.quantity);
  }
  if (appliedPromo) {
    appliedPromo.usedCount += 1;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const orderNumber = `SS26${String(db.orderSeq).padStart(4, "0")}`;
  db.orderSeq += 1;
  const newOrder = {
    id: generateId("ord"),
    orderNumber,
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    items: orderItems,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    promotionCode: appliedPromo?.code,
    shippingName: parsed.data.shippingName,
    shippingPhone: parsed.data.shippingPhone,
    shippingAddress: parsed.data.shippingAddress,
    shippingPostalCode: parsed.data.shippingPostalCode,
    paymentMethod: parsed.data.paymentMethod,
    paymentReference: parsed.data.paymentReference || void 0,
    paymentNote: parsed.data.paymentNote || void 0,
    status: "pending_payment",
    statusHistory: [
      {
        status: "pending_payment",
        note: parsed.data.paymentMethod === "cod" ? "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D (\u0E40\u0E01\u0E47\u0E1A\u0E40\u0E07\u0E34\u0E19\u0E1B\u0E25\u0E32\u0E22\u0E17\u0E32\u0E07)" : "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D \u0E23\u0E2D\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E01\u0E32\u0E23\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19",
        at: now,
        by: user.name
      }
    ],
    createdAt: now,
    updatedAt: now
  };
  db.orders.push(newOrder);
  const cartIdx = db.carts.findIndex((c) => c.userId === user.id);
  if (cartIdx >= 0) db.carts[cartIdx].items = [];
  saveDb(db);
  res.status(201).json(newOrder);
});
app.patch("/api/orders/:id/payment-ref", requireAuth, (req, res) => {
  const ref = String(req.body?.paymentReference || "").trim().slice(0, 100);
  const note = String(req.body?.paymentNote || "").trim().slice(0, 240);
  if (!ref) {
    res.status(400).json({ error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E01\u0E32\u0E23\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19" });
    return;
  }
  const db = loadDb();
  const order = db.orders.find((o) => o.id === req.params.id && o.userId === req.authUser.id);
  if (!order) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D" });
    return;
  }
  if (order.status !== "pending_payment") {
    res.status(400).json({ error: "\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E41\u0E08\u0E49\u0E07\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21\u0E44\u0E14\u0E49" });
    return;
  }
  order.paymentReference = ref;
  if (note) order.paymentNote = note;
  order.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  order.statusHistory.push({
    status: "pending_payment",
    note: `\u0E25\u0E39\u0E01\u0E04\u0E49\u0E32\u0E41\u0E08\u0E49\u0E07\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19 (\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07: ${ref})`,
    at: order.updatedAt,
    by: req.authUser.name
  });
  saveDb(db);
  res.json(order);
});
app.get("/api/admin/dashboard", requireAdmin, (_req, res) => {
  const db = loadDb();
  const nonCancelled = db.orders.filter((o) => o.status !== "cancelled");
  const paidOrDone = db.orders.filter((o) => ["paid", "shipping", "delivered"].includes(o.status));
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.total, 0);
  const paidRevenue = paidOrDone.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = db.orders.filter((o) => o.status === "pending_payment").length;
  const totalMembers = db.users.filter((u) => u.role === "member").length;
  const totalProducts = db.products.length;
  const lowStockProducts = db.products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const monthNames = ["\u0E21.\u0E04.", "\u0E01.\u0E1E.", "\u0E21\u0E35.\u0E04.", "\u0E40\u0E21.\u0E22.", "\u0E1E.\u0E04.", "\u0E21\u0E34.\u0E22.", "\u0E01.\u0E04.", "\u0E2A.\u0E04.", "\u0E01.\u0E22.", "\u0E15.\u0E04.", "\u0E1E.\u0E22.", "\u0E18.\u0E04."];
  const monthMap = /* @__PURE__ */ new Map();
  for (const order of nonCancelled) {
    const key = order.createdAt.slice(0, 7);
    const mIdx = Number(key.slice(5, 7)) - 1;
    const label = `${monthNames[mIdx] || key} ${key.slice(2, 4)}`;
    const existing = monthMap.get(key) || { label, revenue: 0, orders: 0 };
    existing.revenue += order.total;
    existing.orders += 1;
    monthMap.set(key, existing);
  }
  const monthlySales = Array.from(monthMap.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
  const catMap = /* @__PURE__ */ new Map();
  for (const cat of db.categories) {
    catMap.set(cat.id, { name: cat.name, revenue: 0, units: 0 });
  }
  const prodStats = /* @__PURE__ */ new Map();
  for (const order of nonCancelled) {
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) {
        const entry = catMap.get(prod.categoryId);
        if (entry) {
          entry.revenue += item.lineTotal;
          entry.units += item.quantity;
        }
      }
      const pEntry = prodStats.get(item.productId) || {
        productId: item.productId,
        name: item.name,
        sku: item.sku,
        units: 0,
        revenue: 0
      };
      pEntry.units += item.quantity;
      pEntry.revenue += item.lineTotal;
      prodStats.set(item.productId, pEntry);
    }
  }
  const statuses = ["pending_payment", "paid", "shipping", "delivered", "cancelled"];
  const ordersByStatus = statuses.map((status) => ({
    status,
    label: ORDER_STATUS_LABELS[status],
    count: db.orders.filter((o) => o.status === status).length
  }));
  const stats = {
    totalRevenue,
    paidRevenue,
    totalOrders: db.orders.length,
    pendingOrders,
    totalMembers,
    totalProducts,
    lowStockCount: lowStockProducts.length,
    monthlySales,
    salesByCategory: Array.from(catMap.values()),
    ordersByStatus,
    topProducts: Array.from(prodStats.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    recentOrders: [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    lowStockProducts
  };
  res.json(stats);
});
app.get("/api/admin/members", requireAdmin, (req, res) => {
  const db = loadDb();
  const q = String(req.query.q || "").trim().toLowerCase();
  let list = db.users.filter((u) => u.role === "member");
  if (q) {
    list = list.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.toLowerCase().includes(q)
    );
  }
  const result = list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((u) => ({
    ...sanitizeUser(u),
    orderCount: db.orders.filter((o) => o.userId === u.id).length,
    totalSpent: db.orders.filter((o) => o.userId === u.id && o.status !== "cancelled").reduce((s, o) => s + o.total, 0)
  }));
  res.json(result);
});
app.post("/api/admin/members", requireAdmin, (req, res) => {
  const parsed = adminMemberCreateSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const email = parsed.data.email.toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A\u0E41\u0E25\u0E49\u0E27" });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { hash, salt } = hashPassword(parsed.data.password);
  const newUser = {
    id: generateId("usr"),
    name: parsed.data.name,
    email,
    phone: parsed.data.phone,
    role: "member",
    address: parsed.data.address,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now
  };
  db.users.push(newUser);
  saveDb(db);
  res.status(201).json(sanitizeUser(newUser));
});
app.patch("/api/admin/members/:id", requireAdmin, (req, res) => {
  const parsed = adminMemberUpdateSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.params.id && u.role === "member");
  if (!user) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01" });
    return;
  }
  user.name = parsed.data.name;
  user.phone = parsed.data.phone;
  user.address = parsed.data.address;
  if (parsed.data.newPassword) {
    const { hash, salt } = hashPassword(parsed.data.newPassword);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    db.sessions = db.sessions.filter((s) => s.userId !== user.id);
  }
  user.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDb(db);
  res.json(sanitizeUser(user));
});
app.delete("/api/admin/members/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id && u.role === "member");
  if (idx < 0) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01" });
    return;
  }
  const [removed] = db.users.splice(idx, 1);
  db.sessions = db.sessions.filter((s) => s.userId !== removed.id);
  db.carts = db.carts.filter((c) => c.userId !== removed.id);
  saveDb(db);
  res.json({ ok: true });
});
app.get("/api/admin/products", requireAdmin, (_req, res) => {
  const db = loadDb();
  res.json([...db.products].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
});
app.post("/api/admin/products", requireAdmin, (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  if (!isValidImageSrc(parsed.data.imageUrl)) {
    res.status(400).json({ error: "\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07 (\u0E23\u0E2D\u0E07\u0E23\u0E31\u0E1A\u0E40\u0E09\u0E1E\u0E32\u0E30 https://, http:// \u0E2B\u0E23\u0E37\u0E2D /src/assets/)" });
    return;
  }
  const db = loadDb();
  if (!db.categories.some((c) => c.id === parsed.data.categoryId)) {
    res.status(400).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01" });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const product = {
    id: generateId("prd"),
    ...parsed.data,
    compareAtPrice: parsed.data.compareAtPrice || void 0,
    createdAt: now,
    updatedAt: now
  };
  db.products.push(product);
  saveDb(db);
  res.status(201).json(product);
});
app.patch("/api/admin/products/:id", requireAdmin, (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  if (!isValidImageSrc(parsed.data.imageUrl)) {
    res.status(400).json({ error: "\u0E25\u0E34\u0E07\u0E01\u0E4C\u0E23\u0E39\u0E1B\u0E20\u0E32\u0E1E\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" });
    return;
  }
  const db = loadDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32" });
    return;
  }
  if (!db.categories.some((c) => c.id === parsed.data.categoryId)) {
    res.status(400).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01" });
    return;
  }
  const updated = {
    ...db.products[idx],
    ...parsed.data,
    compareAtPrice: parsed.data.compareAtPrice || void 0,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.products[idx] = updated;
  saveDb(db);
  res.json(updated);
});
app.patch("/api/admin/products/:id/stock", requireAdmin, (req, res) => {
  const db = loadDb();
  const prod = db.products.find((p) => p.id === req.params.id);
  if (!prod) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32" });
    return;
  }
  if (typeof req.body?.stock === "number") {
    prod.stock = Math.max(0, Math.min(1e5, Math.floor(req.body.stock)));
  } else if (typeof req.body?.delta === "number") {
    prod.stock = Math.max(0, Math.min(1e5, prod.stock + Math.floor(req.body.delta)));
  } else {
    res.status(400).json({ error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E08\u0E33\u0E19\u0E27\u0E19\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E04\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D" });
    return;
  }
  prod.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDb(db);
  res.json(prod);
});
app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32" });
    return;
  }
  db.products.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});
app.post("/api/admin/categories", requireAdmin, (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  if (db.categories.some((c) => c.slug.toLowerCase() === parsed.data.slug.toLowerCase())) {
    res.status(409).json({ error: "Slug \u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E19\u0E35\u0E49\u0E16\u0E39\u0E01\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E41\u0E25\u0E49\u0E27" });
    return;
  }
  const cat = {
    id: generateId("cat"),
    ...parsed.data,
    slug: parsed.data.slug.toLowerCase(),
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.categories.push(cat);
  saveDb(db);
  res.status(201).json(cat);
});
app.patch("/api/admin/categories/:id", requireAdmin, (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const cat = db.categories.find((c) => c.id === req.params.id);
  if (!cat) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32" });
    return;
  }
  if (db.categories.some(
    (c) => c.id !== cat.id && c.slug.toLowerCase() === parsed.data.slug.toLowerCase()
  )) {
    res.status(409).json({ error: "Slug \u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E19\u0E35\u0E49\u0E16\u0E39\u0E01\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E41\u0E25\u0E49\u0E27" });
    return;
  }
  cat.name = parsed.data.name;
  cat.slug = parsed.data.slug.toLowerCase();
  cat.description = parsed.data.description;
  cat.sortOrder = parsed.data.sortOrder;
  saveDb(db);
  res.json(cat);
});
app.delete("/api/admin/categories/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  if (db.products.some((p) => p.categoryId === req.params.id)) {
    res.status(400).json({ error: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E25\u0E1A\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E17\u0E35\u0E48\u0E21\u0E35\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E1C\u0E39\u0E01\u0E2D\u0E22\u0E39\u0E48\u0E44\u0E14\u0E49 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E22\u0E49\u0E32\u0E22\u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E1A\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32\u0E01\u0E48\u0E2D\u0E19" });
    return;
  }
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2B\u0E21\u0E27\u0E14\u0E2B\u0E21\u0E39\u0E48\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32" });
    return;
  }
  db.categories.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});
app.get("/api/admin/promotions", requireAdmin, (_req, res) => {
  const db = loadDb();
  res.json([...db.promotions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
});
app.post("/api/admin/promotions", requireAdmin, (req, res) => {
  const parsed = promotionSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const code = parsed.data.code.toUpperCase();
  if (db.promotions.some((p) => p.code.toUpperCase() === code)) {
    res.status(409).json({ error: "\u0E42\u0E04\u0E49\u0E14\u0E42\u0E1B\u0E23\u0E42\u0E21\u0E0A\u0E31\u0E48\u0E19\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A\u0E41\u0E25\u0E49\u0E27" });
    return;
  }
  if (parsed.data.discountType === "percent" && parsed.data.discountValue > 90) {
    res.status(400).json({ error: "\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E41\u0E1A\u0E1A\u0E40\u0E1B\u0E2D\u0E23\u0E4C\u0E40\u0E0B\u0E47\u0E19\u0E15\u0E4C\u0E15\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 90%" });
    return;
  }
  const promo = {
    id: generateId("prm"),
    ...parsed.data,
    code,
    maxDiscount: parsed.data.maxDiscount || void 0,
    usedCount: 0,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.promotions.push(promo);
  saveDb(db);
  res.status(201).json(promo);
});
app.patch("/api/admin/promotions/:id", requireAdmin, (req, res) => {
  const parsed = promotionSchema.safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const idx = db.promotions.findIndex((p) => p.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E42\u0E1B\u0E23\u0E42\u0E21\u0E0A\u0E31\u0E48\u0E19" });
    return;
  }
  const code = parsed.data.code.toUpperCase();
  if (db.promotions.some((p) => p.id !== req.params.id && p.code.toUpperCase() === code)) {
    res.status(409).json({ error: "\u0E42\u0E04\u0E49\u0E14\u0E42\u0E1B\u0E23\u0E42\u0E21\u0E0A\u0E31\u0E48\u0E19\u0E19\u0E35\u0E49\u0E21\u0E35\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A\u0E41\u0E25\u0E49\u0E27" });
    return;
  }
  if (parsed.data.discountType === "percent" && parsed.data.discountValue > 90) {
    res.status(400).json({ error: "\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14\u0E41\u0E1A\u0E1A\u0E40\u0E1B\u0E2D\u0E23\u0E4C\u0E40\u0E0B\u0E47\u0E19\u0E15\u0E4C\u0E15\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 90%" });
    return;
  }
  const updated = {
    ...db.promotions[idx],
    ...parsed.data,
    code,
    maxDiscount: parsed.data.maxDiscount || void 0
  };
  db.promotions[idx] = updated;
  saveDb(db);
  res.json(updated);
});
app.delete("/api/admin/promotions/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  const idx = db.promotions.findIndex((p) => p.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E42\u0E1B\u0E23\u0E42\u0E21\u0E0A\u0E31\u0E48\u0E19" });
    return;
  }
  db.promotions.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});
app.get("/api/admin/orders", requireAdmin, (req, res) => {
  const db = loadDb();
  const status = String(req.query.status || "").trim();
  const q = String(req.query.q || "").trim().toLowerCase();
  let list = [...db.orders];
  if (status && status !== "all") {
    list = list.filter((o) => o.status === status);
  }
  if (q) {
    list = list.filter(
      (o) => o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.shippingName.toLowerCase().includes(q) || o.shippingPhone.toLowerCase().includes(q) || (o.paymentReference || "").toLowerCase().includes(q)
    );
  }
  list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list);
});
app.patch("/api/admin/orders/:id/status", requireAdmin, (req, res) => {
  const parsed = z.object({
    status: z.enum(["pending_payment", "paid", "shipping", "delivered", "cancelled"]),
    note: z.string().trim().max(240).optional()
  }).safeParse(req.body);
  if (!parsed.success) return handleZodError(res, parsed);
  const db = loadDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D" });
    return;
  }
  const prevStatus = order.status;
  const nextStatus = parsed.data.status;
  if (prevStatus !== "cancelled" && nextStatus === "cancelled") {
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) prod.stock += item.quantity;
    }
  } else if (prevStatus === "cancelled" && nextStatus !== "cancelled") {
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  order.status = nextStatus;
  order.updatedAt = now;
  order.statusHistory.push({
    status: nextStatus,
    note: parsed.data.note || `\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E40\u0E1B\u0E47\u0E19 ${ORDER_STATUS_LABELS[nextStatus]}`,
    at: now,
    by: req.authUser.name
  });
  saveDb(db);
  res.json(order);
});
app.get("/api/admin/reports/export", requireAdmin, (_req, res) => {
  const db = loadDb();
  const headers = [
    "\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D",
    "\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E31\u0E48\u0E07\u0E0B\u0E37\u0E49\u0E2D",
    "\u0E0A\u0E37\u0E48\u0E2D\u0E25\u0E39\u0E01\u0E04\u0E49\u0E32",
    "\u0E2D\u0E35\u0E40\u0E21\u0E25",
    "\u0E22\u0E2D\u0E14\u0E2A\u0E34\u0E19\u0E04\u0E49\u0E32",
    "\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14",
    "\u0E04\u0E48\u0E32\u0E08\u0E31\u0E14\u0E2A\u0E48\u0E07",
    "\u0E22\u0E2D\u0E14\u0E2A\u0E38\u0E17\u0E18\u0E34",
    "\u0E42\u0E04\u0E49\u0E14\u0E2A\u0E48\u0E27\u0E19\u0E25\u0E14",
    "\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E32\u0E07\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19",
    "\u0E40\u0E25\u0E02\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E0A\u0E33\u0E23\u0E30\u0E40\u0E07\u0E34\u0E19",
    "\u0E2A\u0E16\u0E32\u0E19\u0E30"
  ];
  const rows = db.orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(
    (o) => [
      o.orderNumber,
      o.createdAt.slice(0, 10),
      o.shippingName,
      o.customerEmail,
      o.subtotal,
      o.discountAmount,
      o.shippingFee,
      o.total,
      o.promotionCode || "-",
      PAYMENT_METHOD_LABELS[o.paymentMethod],
      o.paymentReference || "-",
      ORDER_STATUS_LABELS[o.status]
    ].map(csvCell).join(",")
  );
  const csv = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="sunsun-sales-report.csv"');
  res.send(csv);
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "\u0E44\u0E21\u0E48\u0E1E\u0E1A API \u0E17\u0E35\u0E48\u0E23\u0E49\u0E2D\u0E07\u0E02\u0E2D" });
});
app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "\u0E40\u0E01\u0E34\u0E14\u0E02\u0E49\u0E2D\u0E1C\u0E34\u0E14\u0E1E\u0E25\u0E32\u0E14\u0E20\u0E32\u0E22\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A" });
});
var app_default = app;
export {
  app,
  app_default as default
};
