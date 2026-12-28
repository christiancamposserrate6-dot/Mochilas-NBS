import { useEffect, useState } from "react";

export type Category = "Todos" | "Mochilas" | "Infantil" | "Con ruedas" | "Loncheras" | "Sets escolares" | string;

export type ProductOption = {
  id: string;
  name: string;
  price: number | null;
};

export type SaleMethod = {
  id: string;
  type: SaleMethodType;
  quantity: number;
  price: number | null;
};

export type SaleMethodType = "unit" | "wholesale" | "set" | "pack";

export type SaleMode = "unit" | "three" | "half-dozen" | "dozen" | "custom";

export const saleModeLabels: Record<SaleMode, string> = {
  unit: "Por unidad",
  three: "Por 3 unidades",
  "half-dozen": "Por media docena (6)",
  dozen: "Por docena (12)",
  custom: "Cantidad personalizada",
};

const saleModeQuantities: Record<Exclude<SaleMode, "custom">, number> = {
  unit: 1,
  three: 3,
  "half-dozen": 6,
  dozen: 12,
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  collection: "NBS" | "NBS Collection";
  description: string;
  image: string;
  gallery: string[];
  colors: string[];
  badge?: string;
  featured?: boolean;
  price: number | null;
  available: boolean;
  options: ProductOption[];
  saleMethods: SaleMethod[];
  saleMode: SaleMode;
  saleQuantity: number;
};

export const STORE_CONFIG = { businessName: "Mochilas NBS", whatsapp: "61200002", email: "", instagram: "", coverImage: "", adminEmails: ["christiancamposserrate6@gmail.com", "floresballon@hotmail.com"] };
export type StoreSettings = typeof STORE_CONFIG;
const PRODUCTS_KEY = "nbs-admin-products";
const CATEGORIES_KEY = "nbs-admin-categories";
const UPDATE_EVENT = "nbs-store-updated";

const setOptions: ProductOption[] = [
  { id: "mochila", name: "Mochila", price: null },
  { id: "lonchera", name: "Lonchera", price: null },
  { id: "estuchera", name: "Estuchera", price: null },
];

export const products: Product[] = [
  { id: "layu-set", slug: "set-layu-escolar", name: "Set LaYu escolar", category: "Sets escolares", collection: "NBS Collection", description: "Set escolar LaYu con mochila, mochila con ruedas, loncheras y estuches a juego.", image: "/products/1000198435.jpg", gallery: ["/products/1000198435.jpg"], colors: [], badge: "Nuevo", featured: true, price: null, available: true, options: setOptions, saleMethods: [{ id: "sale-unit", type: "unit", quantity: 1, price: null }], saleMode: "unit", saleQuantity: 1 },
  { id: "nbs-lavanda-set", slug: "set-nbs-collection-lavanda", name: "Set NBS Collection Lavanda", category: "Mochilas", collection: "NBS Collection", description: "Set NBS Collection en lavanda con mochila, bolso y accesorios coordinados.", image: "/products/1000198256.jpg", gallery: ["/products/1000198256.jpg"], colors: ["Lavanda"], badge: "NBS Collection", featured: true, price: null, available: true, options: setOptions, saleMethods: [{ id: "sale-unit", type: "unit", quantity: 1, price: null }], saleMode: "unit", saleQuantity: 1 },
];

const fallbackProductOption = (product: Partial<Product>): ProductOption => ({ id: `${String(product.id ?? "product")}-unit`, name: "Producto", price: typeof product.price === "number" ? product.price : null });
export function normalizeProduct(raw: Partial<Product>): Product {
  const image = typeof raw.image === "string" && raw.image.trim() ? raw.image : "/products/1000198435.jpg";
  const gallery = Array.isArray(raw.gallery) ? raw.gallery.filter((item): item is string => typeof item === "string" && Boolean(item.trim())) : [];
  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const options = rawOptions.map((option, index) => ({ id: typeof option?.id === "string" && option.id ? option.id : `option-${index + 1}`, name: typeof option?.name === "string" ? option.name.trim() : "", price: typeof option?.price === "number" && Number.isFinite(option.price) ? option.price : null })).filter(option => option.name);
  const legacyMode = raw.saleMode === "three" || raw.saleMode === "half-dozen" || raw.saleMode === "dozen" || raw.saleMode === "custom" ? raw.saleMode : "unit";
  const legacyQuantity = Math.max(1, Math.round(typeof raw.saleQuantity === "number" && Number.isFinite(raw.saleQuantity) ? raw.saleQuantity : saleModeQuantities[legacyMode === "custom" ? "unit" : legacyMode]));
  const rawSaleMethods = Array.isArray(raw.saleMethods) ? raw.saleMethods : [];
  const saleMethods: SaleMethod[] = rawSaleMethods.map((method, index) => ({
    id: typeof method?.id === "string" && method.id ? method.id : `sale-${index + 1}`,
    type: (method?.type === "wholesale" || method?.type === "set" || method?.type === "pack" ? method.type : (typeof method?.quantity === "number" && method.quantity > 1 ? "wholesale" : "unit")) as SaleMethodType,
    quantity: Math.max(1, Math.round(typeof method?.quantity === "number" && Number.isFinite(method.quantity) ? method.quantity : 1)),
    price: typeof method?.price === "number" && Number.isFinite(method.price) ? method.price : null,
  }));
  const normalizedSaleMethods: SaleMethod[] = saleMethods.length ? saleMethods : [{ id: `sale-${legacyQuantity}`, type: (legacyQuantity === 1 ? "unit" : "wholesale") as SaleMethodType, quantity: legacyQuantity, price: typeof raw.price === "number" && Number.isFinite(raw.price) ? raw.price : null }];
  const firstSaleMethod = normalizedSaleMethods[0];
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `product-${Date.now()}`,
    slug: typeof raw.slug === "string" && raw.slug ? raw.slug : String(raw.name ?? "producto").toLowerCase().trim().replace(/[^a-z0-9áéíóúñü]+/gi, "-").replace(/^-|-$/g, ""),
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Producto sin nombre",
    category: typeof raw.category === "string" && raw.category ? raw.category : "Mochilas",
    collection: raw.collection === "NBS" ? "NBS" : "NBS Collection",
    description: typeof raw.description === "string" ? raw.description : "",
    image,
    gallery: Array.from(new Set([image, ...gallery])),
    colors: Array.isArray(raw.colors) ? raw.colors.filter((color): color is string => typeof color === "string" && Boolean(color.trim())) : [],
    badge: typeof raw.badge === "string" ? raw.badge : undefined,
    featured: Boolean(raw.featured),
    price: firstSaleMethod.price,
    available: raw.available !== false,
    options: options.length ? options : [fallbackProductOption(raw)],
    saleMethods: normalizedSaleMethods,
    saleMode: legacyMode,
    saleQuantity: firstSaleMethod.quantity,
  };
}

export function normalizeProducts(rawProducts: Partial<Product>[]): Product[] {
  const usedSlugs = new Set<string>();
  return rawProducts.map(raw => {
    const product = normalizeProduct(raw);
    const baseSlug = product.slug || product.name.toLowerCase().trim().replace(/[^a-z0-9áéíóúñü]+/gi, "-").replace(/^-|-$/g, "") || "producto";
    let slug = baseSlug;
    if (usedSlugs.has(slug)) {
      const idSuffix = product.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(-24) || "producto";
      slug = `${baseSlug}-${idSuffix}`;
      let counter = 2;
      while (usedSlugs.has(slug)) slug = `${baseSlug}-${idSuffix}-${counter++}`;
    }
    usedSlugs.add(slug);
    return slug === product.slug ? product : { ...product, slug };
  });
}

export const categories: string[] = ["Todos", "Mochilas", "Infantil", "Con ruedas", "Loncheras", "Sets escolares"];

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const value = window.localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
function notifyStoreChange(detail?: Product[]) { window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: detail ? { products: detail } : undefined })); }
type StoreSnapshot = { products: Product[] | null; categories: string[] | null; settings: StoreSettings | null };
export async function loadStoreSnapshot(): Promise<StoreSnapshot | null> { try { const response = await fetch("/api/store/catalog", { credentials: "include" }); return response.ok ? await response.json() as StoreSnapshot : null; } catch { return null; } }
export async function loadStoreSettings(): Promise<StoreSettings | null> { try { const response = await fetch("/api/store/settings", { credentials: "include" }); return response.ok ? await response.json() as StoreSettings : null; } catch { return null; } }
export async function syncStoreSnapshot(snapshot: { products: Product[]; categories: string[]; settings: StoreSettings }, timeoutMs = 30000): Promise<boolean> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch("/api/store/catalog", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(snapshot), signal: controller.signal });
    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeout);
  }
}
export async function syncStoreSettings(settings: StoreSettings): Promise<boolean> { try { const response = await fetch("/api/store/settings", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings), signal: AbortSignal.timeout(15000) }); return response.ok; } catch { return false; } }
export function getProducts() { return normalizeProducts(readStored<Partial<Product>[]>(PRODUCTS_KEY, products)); }
export function saveProducts(value: Product[]) { try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(value)); } catch { localStorage.removeItem(PRODUCTS_KEY); } notifyStoreChange(value); }
export function getCategories() { return readStored<string[]>(CATEGORIES_KEY, categories); }
export function saveCategories(value: string[]) { localStorage.setItem(CATEGORIES_KEY, JSON.stringify(value)); notifyStoreChange(); }
export function getStoreSettings(): StoreSettings { const value = readStored<Partial<StoreSettings>>("nbs-admin-settings", STORE_CONFIG); const storedEmails = Array.isArray(value.adminEmails) ? value.adminEmails : []; const coverImage = value.coverImage === "/products/1000198435.jpg" ? "" : value.coverImage ?? ""; return { ...STORE_CONFIG, ...value, whatsapp: STORE_CONFIG.whatsapp, coverImage, adminEmails: Array.from(new Set([...STORE_CONFIG.adminEmails, ...storedEmails].map(emailAddress => emailAddress.trim().toLowerCase()))) }; }
export function saveStoreSettings(value: StoreSettings) { localStorage.setItem("nbs-admin-settings", JSON.stringify(value)); notifyStoreChange(); }
export function useStoreProducts() {
  const [value, setValue] = useState<Product[]>([]);
  useEffect(() => { const refresh = (event?: Event) => { const detail = (event as CustomEvent<{ products?: Product[] }> | undefined)?.detail; setValue(detail?.products ? normalizeProducts(detail.products) : getProducts()); }; const refreshFromServer = () => void loadStoreSnapshot().then(snapshot => setValue(snapshot?.products ? normalizeProducts(snapshot.products) : getProducts())); refreshFromServer(); const interval = window.setInterval(refreshFromServer, 30000); window.addEventListener("focus", refreshFromServer); window.addEventListener(UPDATE_EVENT, refresh); window.addEventListener("storage", refresh); return () => { window.clearInterval(interval); window.removeEventListener("focus", refreshFromServer); window.removeEventListener(UPDATE_EVENT, refresh); window.removeEventListener("storage", refresh); }; }, []);
  return value;
}
export function useStoreCategories() {
  const [value, setValue] = useState<string[]>([]);
  useEffect(() => { const refresh = () => setValue(getCategories()); const refreshFromServer = () => void loadStoreSnapshot().then(snapshot => setValue(snapshot?.categories ?? getCategories())); refreshFromServer(); const interval = window.setInterval(refreshFromServer, 30000); window.addEventListener("focus", refreshFromServer); window.addEventListener(UPDATE_EVENT, refresh); window.addEventListener("storage", refresh); return () => { window.clearInterval(interval); window.removeEventListener("focus", refreshFromServer); window.removeEventListener(UPDATE_EVENT, refresh); window.removeEventListener("storage", refresh); }; }, []);
  return value;
}
export function useStoreSettings() {
  const [value, setValue] = useState<StoreSettings>(getStoreSettings);
  useEffect(() => { const refresh = () => setValue(getStoreSettings()); const refreshFromServer = () => void loadStoreSettings().then(settings => { if (settings) setValue({ ...STORE_CONFIG, ...settings, whatsapp: STORE_CONFIG.whatsapp, adminEmails: Array.from(new Set([...(STORE_CONFIG.adminEmails ?? []), ...(settings.adminEmails ?? [])])) }); }); refreshFromServer(); const interval = window.setInterval(refreshFromServer, 30000); window.addEventListener("focus", refreshFromServer); window.addEventListener(UPDATE_EVENT, refresh); window.addEventListener("storage", refresh); return () => { window.clearInterval(interval); window.removeEventListener("focus", refreshFromServer); window.removeEventListener(UPDATE_EVENT, refresh); window.removeEventListener("storage", refresh); }; }, []);
  return value;
}

export function formatPrice(price: number | null) {
  if (price === null) return "Precio por confirmar";
  return `Bs ${new Intl.NumberFormat("es-BO", { maximumFractionDigits: 0 }).format(price)}`;
}

export function getSaleQuantity(product: Pick<Product, "saleMode" | "saleQuantity">) {
  return product.saleMode === "custom" ? Math.max(1, product.saleQuantity) : saleModeQuantities[product.saleMode];
}

export function formatSaleMethod(product: Pick<Product, "saleMode" | "saleQuantity">) {
  const quantity = getSaleQuantity(product);
  if (quantity === 1) return "Venta por unidad";
  if (product.saleMode === "half-dozen") return "Venta por media docena (6 unidades)";
  if (product.saleMode === "dozen") return "Venta por docena (12 unidades)";
  return `Venta por ${quantity} unidades`;
}

export function formatSaleMethodQuantity(method: Pick<SaleMethod, "type" | "quantity">) {
  const quantity = Math.max(1, Math.round(method.quantity));
  if (method.type === "wholesale") return `Por mayor (${quantity} unidades)`;
  if (method.type === "set") return "Por set";
  if (method.type === "pack") return `Por pack (${quantity} sets)`;
  return "Por unidad";
}

export function formatSaleMethods(product: Pick<Product, "saleMethods" | "saleMode" | "saleQuantity">) {
  return product.saleMethods.length > 1 ? `${product.saleMethods.length} métodos disponibles` : formatSaleMethodQuantity(product.saleMethods[0]);
}
