import { ArrowLeft, Check, Edit3, FileText, LockKeyhole, Package, Plus, Save, Settings2, Tags, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { useAuth } from "@/_core/hooks/useAuth";
import { Product, ProductOption, SaleMethod, SaleMethodType, StoreSettings, STORE_CONFIG, formatPrice, formatSaleMethodQuantity, formatSaleMethods, getStoreSettings, loadStoreSettings, loadStoreSnapshot, normalizeProduct, normalizeProducts, saveCategories, saveProducts, saveStoreSettings, syncStoreSettings, syncStoreSnapshot, useStoreCategories, useStoreProducts } from "@/lib/store";

type AdminSection = "products" | "categories" | "settings";
const emptyOptions: ProductOption[] = [{ id: "mochila", name: "Mochila", price: null }, { id: "lonchera", name: "Lonchera", price: null }, { id: "estuchera", name: "Estuchera", price: null }];
const emptyForm = (): Product => ({ id: `product-${Date.now()}`, slug: "", name: "", category: "Mochilas", collection: "NBS Collection", description: "", image: "/products/1000198435.jpg", gallery: ["/products/1000198435.jpg"], colors: [], price: null, available: true, options: emptyOptions, saleMethods: [{ id: "sale-unit", type: "unit", quantity: 1, price: null }], saleMode: "unit", saleQuantity: 1 });
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9áéíóúñü]+/gi, "-").replace(/^-|-$/g, "");
const compactDataUrl = (source: string) => new Promise<string>(resolve => {
  if (!source.startsWith("data:image/")) { resolve(source); return; }
  const image = new Image();
  image.onload = () => {
    const render = (maxSide: number, quality: number) => {
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", quality);
    };
    const first = render(640, 0.44);
    resolve(first.length <= 100000 ? first : render(360, 0.26));
  };
  image.onerror = () => resolve(source);
  image.src = source;
});
const compactProduct = async (product: Product) => {
  const images = Array.from(new Set([product.image, ...(product.gallery ?? [])].filter(Boolean))).slice(0, 10);
  const compacted = await Promise.all(images.map(compactDataUrl));
  return normalizeProduct({ ...product, image: compacted[0] ?? product.image, gallery: compacted });
};

function EmailLoginCard() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/email-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "No se pudo iniciar sesión.");
      window.location.reload();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "No se pudo iniciar sesión.");
      setSubmitting(false);
    }
  };

  return <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso administrativo</strong><p>Escribe uno de los correos autorizados para entrar al panel.</p><form onSubmit={submit} className="admin-login-form"><input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="tu-correo@ejemplo.com" autoComplete="email" required /><button className="button button-dark" type="submit" disabled={submitting}>{submitting ? "Entrando…" : "Entrar con correo"}</button></form>{error && <small className="admin-save-error" role="alert">{error}</small>}<small>Acceso simple por correo; no usa Manus.</small></div></div>;
}

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const products = useStoreProducts();
  const categoryList = useStoreCategories();
  const [activeSection, setActiveSection] = useState<AdminSection>("products");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Product>(emptyForm());
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const savedSettings = getStoreSettings();
  const [businessName, setBusinessName] = useState(savedSettings.businessName);
  const [whatsapp, setWhatsapp] = useState(savedSettings.whatsapp);
  const [email, setEmail] = useState(savedSettings.email);
  const [instagram, setInstagram] = useState(savedSettings.instagram);
  const [coverImage, setCoverImage] = useState(savedSettings.coverImage);
  const [adminEmails, setAdminEmails] = useState(savedSettings.adminEmails);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [savingCatalog, setSavingCatalog] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => { if (!user) return; void loadStoreSnapshot().then(snapshot => { if (!snapshot?.products) void syncStoreSnapshot({ products, categories: categoryList, settings: getStoreSettings() }); }); void loadStoreSettings().then(settings => { if (!settings) return; setBusinessName(settings.businessName); setWhatsapp(settings.whatsapp?.trim() || STORE_CONFIG.whatsapp); setEmail(settings.email); setInstagram(settings.instagram); setCoverImage(settings.coverImage); setAdminEmails(Array.from(new Set([...STORE_CONFIG.adminEmails, ...(settings.adminEmails ?? [])].map(emailAddress => emailAddress.trim().toLowerCase())))); }); }, [user]);

  const openNewProduct = () => { setEditingProduct(null); setCreating(true); setForm(emptyForm()); };
  const openEditProduct = (product: Product) => { setCreating(false); setEditingProduct(product); setForm({ ...product, colors: product.colors ?? [], options: product.options.map(option => ({ ...option })), saleMethods: product.saleMethods.map(method => ({ ...method })) }); };
  const saveProduct = () => {
    if (!form.name.trim()) return;
    setSavingCatalog(true); setSaveError("");
    const next = normalizeProduct({ ...form, name: form.name.trim(), slug: form.slug || slugify(form.name) });
    const nextProducts = normalizeProducts(editingProduct ? products.map(product => product.id === next.id ? next : product) : [...products, next]);
    setSavingCatalog(false);
    setEditingProduct(null);
    setCreating(false);
    setForm(emptyForm());
    window.setTimeout(() => { void (async () => {
      const compacted = await Promise.all(nextProducts.map(compactProduct));
      saveProducts(compacted);
      window.setTimeout(() => { void syncStoreSnapshot({ products: compacted, categories: categoryList, settings: getStoreSettings() }).then(ok => {
        if (!ok) setSaveError("Se guardó en este dispositivo, pero la sincronización tardó demasiado o falló. Inténtalo nuevamente cuando tengas conexión.");
      }); }, 0);
    })(); }, 0);
  };
  const deleteProduct = (id: string) => { if (window.confirm("¿Eliminar este producto del catálogo?")) { const nextProducts = products.filter(product => product.id !== id); saveProducts(nextProducts); void syncStoreSnapshot({ products: nextProducts, categories: categoryList, settings: getStoreSettings() }); } };
  const saveCategory = () => { const value = newCategory.trim(); if (!value || value === "Todos") return; let nextCategories = categoryList; let nextProducts = products; if (editingCategory) { if (categoryList.some(item => item !== editingCategory && item.toLowerCase() === value.toLowerCase())) return; nextCategories = categoryList.map(item => item === editingCategory ? value : item); nextProducts = products.map(product => product.category === editingCategory ? { ...product, category: value } : product); saveCategories(nextCategories); saveProducts(nextProducts); } else { if (categoryList.some(item => item.toLowerCase() === value.toLowerCase())) return; nextCategories = [...categoryList, value]; saveCategories(nextCategories); } setSavingCatalog(false); setSaveError(""); setNewCategory(""); setEditingCategory(null); window.setTimeout(() => { void syncStoreSnapshot({ products: nextProducts, categories: nextCategories, settings: getStoreSettings() }).then(ok => { if (!ok) setSaveError("La categoría se guardó en este dispositivo, pero la sincronización tardó demasiado o falló."); }); }, 0); };
  const editCategory = (category: string) => { setEditingCategory(category); setNewCategory(category); };
  const deleteCategory = (category: string) => { if (category === "Todos") return; if (window.confirm(`¿Eliminar la categoría ${category}?`)) { const nextCategories = categoryList.filter(item => item !== category); saveCategories(nextCategories); void syncStoreSnapshot({ products, categories: nextCategories, settings: getStoreSettings() }); } };
  const saveSettings = () => { const settings: StoreSettings = { businessName, whatsapp, email, instagram, coverImage, adminEmails: Array.from(new Set([...STORE_CONFIG.adminEmails, ...adminEmails].map(emailAddress => emailAddress.trim().toLowerCase()))) }; setAdminEmails(settings.adminEmails); saveStoreSettings(settings); setSaveError(""); void syncStoreSettings(settings).then(ok => { if (ok) { setSaved(true); window.setTimeout(() => setSaved(false), 2200); } else setSaveError("Se guardó en este dispositivo, pero no se pudo actualizar la tienda pública. Revisa tu sesión o conexión e inténtalo nuevamente."); }); };
  const addAdminEmail = () => { const normalized = newAdminEmail.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || adminEmails.includes(normalized)) return; setAdminEmails([...adminEmails, normalized]); setNewAdminEmail(""); };
  const removeAdminEmail = (value: string) => { if (STORE_CONFIG.adminEmails.includes(value)) return; setAdminEmails(adminEmails.filter(emailAddress => emailAddress !== value)); };

  return <main className="admin-page">
    <div className="admin-topbar"><Link href="/" className="admin-back"><ArrowLeft size={16} /> Volver a la tienda</Link><span className="admin-mark">NBS<span>.</span> / ADMIN</span></div>
    <section className="admin-shell">
      <span className="eyebrow">Área privada</span><h1>Panel<br /><em>administrativo.</em></h1>
      {loading ? <div className="admin-card"><p>Verificando acceso...</p></div> : !user ? <EmailLoginCard /> : user.role === "admin" ? <div className="admin-card admin-welcome"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Hola, {user.name || "administrador"}</strong><p>Administra aquí el contenido de tu tienda NBS.</p><button className="button button-light" onClick={logout}>Cambiar de correo</button></div></div> : <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso no autorizado</strong><p>La cuenta <strong>{user.email || "actual"}</strong> no está registrada como administradora.</p><button className="button button-dark" onClick={logout}>Cambiar de correo</button></div></div>}
      {user && user.role === "admin" && <><div className="admin-modules" role="tablist" aria-label="Secciones administrativas"><button className={activeSection === "products" ? "is-active" : ""} onClick={() => setActiveSection("products")}><Package size={18} /><span>Productos</span></button><button className={activeSection === "categories" ? "is-active" : ""} onClick={() => setActiveSection("categories")}><Tags size={18} /><span>Categorías</span></button><button className={activeSection === "settings" ? "is-active" : ""} onClick={() => setActiveSection("settings")}><Settings2 size={18} /><span>Configuración</span></button></div>
      {saveError && <div className="admin-save-error" role="alert">{saveError}</div>}
      <section className="admin-section-panel">
        {activeSection === "products" && <><div className="admin-section-heading"><div><span className="eyebrow">Catálogo</span><h2>{editingProduct || creating ? (editingProduct ? "Editar producto" : "Nuevo producto") : "Productos"}</h2></div>{!editingProduct && !creating && <div className="admin-heading-actions"><button className="button button-light" disabled={generatingPdf} onClick={async () => { setGeneratingPdf(true); try { await generateCatalogPdf(products, getStoreSettings()); } catch { window.alert("No se pudo generar el PDF. Revisa tu conexión e inténtalo nuevamente."); } finally { setGeneratingPdf(false); } }}><FileText size={15} /> {generatingPdf ? "Generando PDF…" : "Generar catálogo PDF"}</button><button className="button button-teal" onClick={openNewProduct}><Plus size={15} /> Nuevo producto</button></div>}</div>{editingProduct || creating ? <ProductForm form={form} setForm={setForm} categoryList={categoryList} onSave={saveProduct} onCancel={() => { setEditingProduct(null); setCreating(false); setForm(emptyForm()); }} savingCatalog={savingCatalog} /> : <div className="admin-product-list">{products.map(product => <div className="admin-product-row" key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><span>{product.category} · {product.collection}</span><small>{formatSaleMethods(product)}</small></div><button className="admin-icon-action" onClick={() => openEditProduct(product)} aria-label={`Editar ${product.name}`}><Edit3 size={15} /></button><button className="admin-icon-action danger" onClick={() => deleteProduct(product.id)} aria-label={`Eliminar ${product.name}`}><Trash2 size={15} /></button><Link href={`/producto/${product.slug}`}>Ver ficha</Link></div>)}</div>}</>}
        {activeSection === "categories" && <><div className="admin-section-heading"><div><span className="eyebrow">Organización</span><h2>Categorías</h2></div></div><div className="admin-category-list">{categoryList.map(category => <span key={category}>{category}{category !== "Todos" && <><button onClick={() => editCategory(category)} aria-label={`Editar ${category}`}><Edit3 size={12} /></button><button onClick={() => deleteCategory(category)} aria-label={`Eliminar ${category}`}><X size={12} /></button></>}</span>)}</div><div className="admin-add-row"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} placeholder={editingCategory ? "Editar categoría" : "Nueva categoría"} onKeyDown={event => { if (event.key === "Enter") saveCategory(); }} /><button className="button button-dark" onClick={saveCategory}><>{editingCategory ? <Save size={15} /> : <Plus size={15} />}</> {editingCategory ? "Guardar" : "Agregar"}</button>{editingCategory && <button className="button button-light" onClick={() => { setEditingCategory(null); setNewCategory(""); }}><X size={15} /> Cancelar</button>}</div></>}
        {activeSection === "settings" && <><div className="admin-section-heading"><div><span className="eyebrow">Tienda</span><h2>Configuración</h2></div></div><div className="admin-form"><label>Nombre del negocio<input value={businessName} onChange={event => setBusinessName(event.target.value)} /></label><label>Foto de portada <small>Elige una imagen desde tu galería o pega una URL</small><input value={coverImage} onChange={event => setCoverImage(event.target.value)} placeholder="/products/imagen-portada.jpg" /><input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => void compactDataUrl(String(reader.result)).then(setCoverImage); reader.readAsDataURL(file); }} /></label><label>WhatsApp del negocio<input value={whatsapp} onChange={event => setWhatsapp(event.target.value)} placeholder="Ej. 59170000000" /></label><label>Correo de contacto<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="ventas@tutienda.com" /></label><label>Instagram<input value={instagram} onChange={event => setInstagram(event.target.value)} placeholder="@tu_cuenta" /></label><div className="admin-email-editor"><strong>Administradores adicionales</strong><p>Los usuarios que inicien sesión con estos correos podrán administrar la tienda.</p><div className="admin-add-row"><input type="email" value={newAdminEmail} onChange={event => setNewAdminEmail(event.target.value)} onKeyDown={event => { if (event.key === "Enter") addAdminEmail(); }} placeholder="admin@ejemplo.com" /><button className="button button-light" onClick={addAdminEmail}><Plus size={15} /> Añadir</button></div><div className="admin-color-list">{adminEmails.map(emailAddress => <span key={emailAddress}>{emailAddress}{emailAddress === "floresballon@hotmail.com" && <em className="admin-owner-tag">Propietario</em>}{!STORE_CONFIG.adminEmails.includes(emailAddress) && <button type="button" onClick={() => removeAdminEmail(emailAddress)} aria-label={`Eliminar ${emailAddress}`}><X size={12} /></button>}</span>)}</div></div><p>Estos datos se utilizan en los pedidos y la información pública de la tienda.</p><button className="button button-teal" onClick={saveSettings}>{saved ? <><Check size={15} /> Guardado</> : "Guardar cambios"}</button></div></>}
      </section></>}
    </section>
  </main>;
}

async function generateCatalogPdf(products: Product[], settings: StoreSettings) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 38;
  const teal = rgb(0.125, 0.682, 0.647);
  const ink = rgb(0.09, 0.13, 0.12);
  const muted = rgb(0.39, 0.45, 0.43);
  const pale = rgb(0.93, 0.97, 0.95);
  const wrap = (text: string, maxChars: number) => { const words = text.split(/\s+/); const lines: string[] = []; let line = ""; for (const word of words) { if ((line + " " + word).trim().length > maxChars) { if (line) lines.push(line); line = word; } else line = `${line} ${word}`.trim(); } if (line) lines.push(line); return lines; };
  const embedImage = async (source: string) => { const response = await fetch(source); if (!response.ok) throw new Error("No se pudo cargar la imagen"); const bytes = await response.arrayBuffer(); try { return await pdf.embedJpg(bytes); } catch { return await pdf.embedPng(bytes); } };
  const availableProducts = products.filter(product => product.available);

  // Carátula editorial con el logo de la PWA y la identidad de la tienda.
  const cover = pdf.addPage([pageWidth, pageHeight]);
  cover.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: ink });
  cover.drawRectangle({ x: 0, y: pageHeight - 210, width: pageWidth, height: 210, color: teal });
  try { const logo = await embedImage("/icons/icon-512.png"); cover.drawImage(logo, { x: pageWidth / 2 - 68, y: pageHeight - 330, width: 136, height: 136 }); } catch { cover.drawCircle({ x: pageWidth / 2, y: pageHeight - 260, size: 68, color: pale }); }
  cover.drawText(settings.businessName, { x: margin, y: 285, size: 34, font: bold, color: rgb(1, 1, 1), maxWidth: pageWidth - margin * 2, wordBreaks: [" "] });
  cover.drawText("CATÁLOGO DE PRODUCTOS", { x: margin, y: 250, size: 11, font: bold, color: teal });
  cover.drawText("Diseños que van contigo.", { x: margin, y: 190, size: 19, font: regular, color: rgb(0.86, 0.92, 0.89) });
  cover.drawText("Una selección de productos disponibles en el catálogo actual.", { x: margin, y: 160, size: 10, font: regular, color: muted, maxWidth: pageWidth - margin * 2 });
  cover.drawLine({ start: { x: margin, y: 105 }, end: { x: pageWidth - margin, y: 105 }, thickness: 1, color: rgb(0.25, 0.33, 0.31) });
  cover.drawText("Mochilas NBS", { x: margin, y: 82, size: 9, font: bold, color: rgb(0.7, 0.78, 0.75) });
  cover.drawText(new Date().toLocaleDateString("es-BO"), { x: pageWidth - margin - 90, y: 82, size: 9, font: regular, color: muted });

  for (const product of availableProducts) {
    const page = pdf.addPage([pageWidth, pageHeight]);
    page.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: rgb(0.985, 0.99, 0.985) });
    page.drawText(settings.businessName, { x: margin, y: pageHeight - 36, size: 12, font: bold, color: ink });
    page.drawText("CATÁLOGO NBS", { x: pageWidth - margin - 82, y: pageHeight - 36, size: 8, font: bold, color: teal });
    page.drawLine({ start: { x: margin, y: pageHeight - 49 }, end: { x: pageWidth - margin, y: pageHeight - 49 }, thickness: 1.2, color: teal });
    page.drawText(product.category.toUpperCase(), { x: margin, y: pageHeight - 82, size: 8, font: bold, color: teal });
    page.drawText(product.name, { x: margin, y: pageHeight - 112, size: 25, font: bold, color: ink, maxWidth: pageWidth - margin * 2 });
    let infoY = pageHeight - 138;
    for (const line of wrap(product.description || "", 92)) { page.drawText(line, { x: margin, y: infoY, size: 9.5, font: regular, color: muted }); infoY -= 13; }
    if (product.colors?.length) { infoY -= 6; page.drawText(`Colores disponibles: ${product.colors.join(", ")}`, { x: margin, y: infoY, size: 9, font: regular, color: ink, maxWidth: pageWidth - margin * 2 }); infoY -= 15; }

    const gallery = Array.from(new Set([product.image, ...(product.gallery ?? [])].filter(Boolean)));
    const mainX = margin;
    const mainY = 285;
    const mainWidth = 315;
    const mainHeight = 390;
    page.drawRectangle({ x: mainX, y: mainY, width: mainWidth, height: mainHeight, color: pale, borderColor: rgb(0.85, 0.9, 0.87), borderWidth: 0.8 });
    try { const mainImage = await embedImage(gallery[0]); const scale = Math.min((mainWidth - 20) / mainImage.width, (mainHeight - 20) / mainImage.height); page.drawImage(mainImage, { x: mainX + (mainWidth - mainImage.width * scale) / 2, y: mainY + (mainHeight - mainImage.height * scale) / 2, width: mainImage.width * scale, height: mainImage.height * scale }); } catch { page.drawText("Imagen no disponible", { x: mainX + 90, y: mainY + mainHeight / 2, size: 9, font: regular, color: muted }); }
    const infoX = mainX + mainWidth + 25;
    let detailY = pageHeight - 175;
    page.drawText("DETALLES", { x: infoX, y: detailY, size: 8, font: bold, color: teal });
    detailY -= 23;
    for (const line of wrap(product.description || "", 29)) { page.drawText(line, { x: infoX, y: detailY, size: 10, font: regular, color: muted, maxWidth: pageWidth - infoX - margin }); detailY -= 15; }
    if (product.colors?.length) { detailY -= 12; page.drawText("COLORES", { x: infoX, y: detailY, size: 8, font: bold, color: teal }); detailY -= 16; for (const line of wrap(product.colors.join(", "), 29)) { page.drawText(line, { x: infoX, y: detailY, size: 9, font: regular, color: ink, maxWidth: pageWidth - infoX - margin }); detailY -= 13; } }
    detailY -= 14;
    page.drawText("MÉTODOS DE VENTA", { x: infoX, y: detailY, size: 8, font: bold, color: teal });
    detailY -= 20;
    for (const method of product.saleMethods) { page.drawText(formatSaleMethodQuantity(method), { x: infoX, y: detailY, size: 9, font: regular, color: ink, maxWidth: 105 }); page.drawText(formatPrice(method.price), { x: infoX, y: detailY - 13, size: 9, font: bold, color: teal }); detailY -= 34; }
    detailY -= 2;
    page.drawText("PIEZAS / OPCIONES", { x: infoX, y: detailY, size: 8, font: bold, color: teal });
    detailY -= 18;
    const options = product.options?.filter(option => option.name.trim()) ?? [];
    if (options.length) for (const option of options) { page.drawText(option.name, { x: infoX, y: detailY, size: 10, font: regular, color: ink, maxWidth: 105 }); page.drawText(formatPrice(option.price), { x: infoX, y: detailY - 13, size: 9, font: bold, color: teal }); detailY -= 37; }
    else page.drawText(formatPrice(product.price), { x: infoX, y: detailY, size: 14, font: bold, color: ink });

    // Miniaturas grandes: permiten identificar visualmente el resto de fotos
    // sin sacrificar la imagen principal. El cliente puede abrir la ficha web
    // para recorrerlas como carrusel.
    const thumbGap = 7;
    const thumbColumns = Math.min(6, Math.max(1, gallery.length));
    const thumbWidth = (pageWidth - margin * 2 - thumbGap * (thumbColumns - 1)) / thumbColumns;
    const thumbHeight = 72;
    page.drawText("GALERÍA · ABRE LA FICHA WEB PARA VER EL CARRUSEL", { x: margin, y: 265, size: 7.5, font: bold, color: teal });
    for (let index = 0; index < gallery.length; index += 1) {
      const column = index % thumbColumns;
      const row = Math.floor(index / thumbColumns);
      const boxX = margin + column * (thumbWidth + thumbGap);
      const boxY = 183 - row * (thumbHeight + thumbGap);
      page.drawRectangle({ x: boxX, y: boxY, width: thumbWidth, height: thumbHeight, color: pale, borderColor: rgb(0.85, 0.9, 0.87), borderWidth: index === 0 ? 1.5 : 0.5 });
      try { const image = await embedImage(gallery[index]); const scale = Math.min((thumbWidth - 8) / image.width, (thumbHeight - 8) / image.height); page.drawImage(image, { x: boxX + (thumbWidth - image.width * scale) / 2, y: boxY + (thumbHeight - image.height * scale) / 2, width: image.width * scale, height: image.height * scale }); } catch { page.drawText("—", { x: boxX + thumbWidth / 2, y: boxY + thumbHeight / 2, size: 10, font: regular, color: muted }); }
    }
    page.drawText(`Galería interactiva: ${window.location.origin}/producto/${product.slug}`, { x: margin, y: 42, size: 7.5, font: regular, color: teal, maxWidth: pageWidth - margin * 2 });
    page.drawText(settings.whatsapp || settings.email || "Precios y disponibilidad por confirmar", { x: margin, y: 28, size: 8, font: regular, color: muted });
    page.drawText(String(pdf.getPageCount()), { x: pageWidth - margin - 8, y: 28, size: 8, font: regular, color: muted });
  }
  if (!availableProducts.length) { const page = pdf.addPage([pageWidth, pageHeight]); page.drawText("No hay productos disponibles.", { x: margin, y: pageHeight - margin, size: 14, font: regular, color: ink }); }
  const bytes = await pdf.save();
  const pdfBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([pdfBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href = url; link.download = `${settings.businessName.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "catalogo"}.pdf`; document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ProductForm({ form, setForm, categoryList, onSave, onCancel, savingCatalog }: { form: Product; setForm: (value: Product) => void; categoryList: string[]; onSave: () => void; onCancel: () => void; savingCatalog: boolean }) {
  const update = <K extends keyof Product>(key: K, value: Product[K]) => setForm({ ...form, [key]: value });
  const updateOption = (index: number, patch: Partial<ProductOption>) => update("options", form.options.map((option, optionIndex) => optionIndex === index ? { ...option, ...patch } : option));
  const addOption = () => update("options", [...form.options, { id: `option-${Date.now()}`, name: "", price: null }]);
  const removeOption = (index: number) => update("options", form.options.filter((_, optionIndex) => optionIndex !== index));
  const galleryImages = Array.from(new Set([form.image, ...(form.gallery ?? [])].filter(Boolean))).slice(0, 10);
  const setGalleryImages = (images: string[]) => setForm({ ...form, image: images[0] ?? "", gallery: images });
  const removeImage = (index: number) => setGalleryImages(galleryImages.filter((_, imageIndex) => imageIndex !== index));
  const uploadImages = (files: File[]) => { if (!files.length) return; const baseGallery = galleryImages.length === 1 && galleryImages[0] === "/products/1000198435.jpg" ? [] : galleryImages; const room = Math.max(0, 10 - baseGallery.length); const selected = files.slice(0, room); if (!selected.length) return; Promise.all(selected.map(file => new Promise<string>(resolve => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.readAsDataURL(file); }))).then(images => setGalleryImages([...baseGallery, ...images].slice(0, 10))); };
  const addColor = (value: string) => { const color = value.trim(); if (color && !form.colors.some(item => item.toLowerCase() === color.toLowerCase())) update("colors", [...form.colors, color]); };
  const removeColor = (color: string) => update("colors", form.colors.filter(item => item !== color));
  const updateSaleMethod = (index: number, patch: Partial<SaleMethod>) => update("saleMethods", form.saleMethods.map((method, methodIndex) => methodIndex === index ? { ...method, ...patch } : method));
  const addSaleMethod = () => update("saleMethods", [...form.saleMethods, { id: `sale-${Date.now()}`, type: "unit", quantity: 1, price: null }]);
  const removeSaleMethod = (index: number) => update("saleMethods", form.saleMethods.length > 1 ? form.saleMethods.filter((_, methodIndex) => methodIndex !== index) : form.saleMethods);
  return <div className="admin-product-form">
    <label>Nombre del producto<input value={form.name} onChange={event => update("name", event.target.value)} placeholder="Ej. Set escolar" autoFocus /></label>
    <label>Categoría<select value={form.category} onChange={event => update("category", event.target.value)}>{categoryList.filter(category => category !== "Todos").map(category => <option key={category}>{category}</option>)}</select></label>
    <label>Descripción<textarea value={form.description} onChange={event => update("description", event.target.value)} placeholder="Descripción breve del producto" /></label>
    <div className="admin-sale-method"><div className="admin-field-heading"><div><strong>Métodos de venta y precios</strong><small>Elige el tipo y completa la cantidad solo cuando corresponda.</small></div><button type="button" className="button button-light" onClick={addSaleMethod}><Plus size={14} /> Añadir método</button></div>{form.saleMethods.map((method, index) => <div className="admin-sale-row" key={method.id}><label>Tipo<select value={method.type} onChange={event => updateSaleMethod(index, { type: event.target.value as SaleMethodType, quantity: event.target.value === "unit" || event.target.value === "set" ? 1 : method.quantity })}><option value="unit">Por unidad</option><option value="wholesale">Por mayor</option><option value="set">Por set</option><option value="pack">Por pack</option></select></label>{(method.type === "wholesale" || method.type === "pack") && <label>{method.type === "wholesale" ? "Unidades" : "Sets"}<input type="number" min="1" step="1" value={method.quantity} onChange={event => updateSaleMethod(index, { quantity: Math.max(1, Math.round(Number(event.target.value) || 1)) })} /></label>}<label>Precio (Bs)<input type="number" min="0" value={method.price ?? ""} onChange={event => updateSaleMethod(index, { price: event.target.value === "" ? null : Number(event.target.value) })} placeholder="Por confirmar" /></label><strong>{formatSaleMethodQuantity(method)}</strong><button type="button" className="admin-icon-action danger" disabled={form.saleMethods.length === 1} onClick={() => removeSaleMethod(index)} aria-label="Eliminar método de venta"><Trash2 size={14} /></button></div>)}<small className="admin-sale-preview">El cliente podrá elegir entre {form.saleMethods.length} {form.saleMethods.length === 1 ? "método" : "métodos"}; cada uno conservará su propio precio.</small></div>
    <div className="admin-gallery-editor"><div className="admin-field-heading"><div><strong>Fotografías del producto</strong><small>La primera imagen será la principal · máximo 10 fotografías</small></div><span className="admin-gallery-count">{galleryImages.length}/10</span></div>{galleryImages.length > 0 ? <div className="admin-gallery-grid">{galleryImages.map((image, index) => <div className="admin-gallery-item" key={`${image}-${index}`}><img src={image} alt={`Foto ${index + 1} de ${form.name || "producto"}`} /><span>{index === 0 ? "Principal" : `Foto ${index + 1}`}</span><button type="button" onClick={() => removeImage(index)} aria-label={`Eliminar foto ${index + 1}`}><X size={14} /></button></div>)}</div> : <div className="admin-gallery-empty">Aún no hay fotografías seleccionadas.</div>}<label className="admin-gallery-upload"><Plus size={15} /> Añadir fotos desde la galería<input className="admin-gallery-file" type="file" accept="image/*" multiple onChange={event => { uploadImages(Array.from(event.target.files ?? [])); event.currentTarget.value = ""; }} /></label><small>Las imágenes se comprimen automáticamente para guardarse correctamente.</small></div>
    <div className="admin-colors-editor"><strong>Colores disponibles</strong><div className="admin-color-add"><input placeholder="Ej. Negro, rosado, azul" onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addColor(event.currentTarget.value); event.currentTarget.value = ""; } }} /><button type="button" className="button button-light" onClick={event => { const input = event.currentTarget.previousElementSibling as HTMLInputElement | null; if (input) { addColor(input.value); input.value = ""; } }}><Plus size={14} /> Añadir color</button></div><div className="admin-color-list">{form.colors.map(color => <span key={color}>{color}<button type="button" onClick={() => removeColor(color)} aria-label={`Eliminar color ${color}`}><X size={12} /></button></span>)}</div></div>
    <div className="admin-options-editor"><div className="admin-field-heading"><strong>Piezas y precios</strong><button type="button" className="button button-light" onClick={addOption}><Plus size={14} /> Añadir pieza</button></div>{form.options.map((option, index) => <div className="admin-option-row" key={option.id}><input value={option.name} onChange={event => updateOption(index, { name: event.target.value })} placeholder="Ej. Mochila" /><input type="number" min="0" value={option.price ?? ""} onChange={event => updateOption(index, { price: event.target.value === "" ? null : Number(event.target.value) })} placeholder="Precio Bs" /><button type="button" className="admin-icon-action danger" onClick={() => removeOption(index)} aria-label="Eliminar pieza"><Trash2 size={14} /></button></div>)}</div>
    <div className="admin-form-actions"><button className="button button-dark" onClick={onCancel}>Cancelar</button><button className="button button-teal" disabled={savingCatalog} onClick={onSave}><Save size={15} /> {savingCatalog ? "Guardando…" : "Guardar producto"}</button></div>
  </div>;
}
