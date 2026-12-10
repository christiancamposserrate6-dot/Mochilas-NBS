import { ArrowLeft, Check, Edit3, FileText, LockKeyhole, Package, Plus, Save, Settings2, Tags, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Product, ProductOption, StoreSettings, formatPrice, getStoreSettings, loadStoreSnapshot, saveCategories, saveProducts, saveStoreSettings, syncStoreSnapshot, useStoreCategories, useStoreProducts } from "@/lib/store";

type AdminSection = "products" | "categories" | "settings";
const emptyOptions: ProductOption[] = [{ id: "mochila", name: "Mochila", price: null }, { id: "lonchera", name: "Lonchera", price: null }, { id: "estuchera", name: "Estuchera", price: null }];
const emptyForm = (): Product => ({ id: `product-${Date.now()}`, slug: "", name: "", category: "Mochilas", collection: "NBS Collection", description: "", image: "/products/1000198435.jpg", gallery: ["/products/1000198435.jpg"], colors: [], price: null, available: true, options: emptyOptions });
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9áéíóúñü]+/gi, "-").replace(/^-|-$/g, "");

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
  const [adminEmails, setAdminEmails] = useState(savedSettings.adminEmails);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => { if (!user) return; void loadStoreSnapshot().then(snapshot => { if (!snapshot?.products) void syncStoreSnapshot({ products, categories: categoryList, settings: getStoreSettings() }); }); }, [user]);

  const openNewProduct = () => { setEditingProduct(null); setCreating(true); setForm(emptyForm()); };
  const openEditProduct = (product: Product) => { setCreating(false); setEditingProduct(product); setForm({ ...product, colors: product.colors ?? [], options: product.options.map(option => ({ ...option })) }); };
  const saveProduct = () => {
    if (!form.name.trim()) return;
    const next = { ...form, name: form.name.trim(), slug: form.slug || slugify(form.name) };
    const nextProducts = editingProduct ? products.map(product => product.id === next.id ? next : product) : [...products, next];
    saveProducts(nextProducts);
    void syncStoreSnapshot({ products: nextProducts, categories: categoryList, settings: getStoreSettings() });
    setEditingProduct(null);
    setCreating(false);
    setForm(emptyForm());
  };
  const deleteProduct = (id: string) => { if (window.confirm("¿Eliminar este producto del catálogo?")) saveProducts(products.filter(product => product.id !== id)); };
  const saveCategory = () => { const value = newCategory.trim(); if (!value || value === "Todos") return; let nextCategories = categoryList; let nextProducts = products; if (editingCategory) { if (categoryList.some(item => item !== editingCategory && item.toLowerCase() === value.toLowerCase())) return; nextCategories = categoryList.map(item => item === editingCategory ? value : item); nextProducts = products.map(product => product.category === editingCategory ? { ...product, category: value } : product); saveCategories(nextCategories); saveProducts(nextProducts); } else { if (categoryList.some(item => item.toLowerCase() === value.toLowerCase())) return; nextCategories = [...categoryList, value]; saveCategories(nextCategories); } void syncStoreSnapshot({ products: nextProducts, categories: nextCategories, settings: getStoreSettings() }); setNewCategory(""); setEditingCategory(null); };
  const editCategory = (category: string) => { setEditingCategory(category); setNewCategory(category); };
  const deleteCategory = (category: string) => { if (category === "Todos") return; if (window.confirm(`¿Eliminar la categoría ${category}?`)) saveCategories(categoryList.filter(item => item !== category)); };
  const saveSettings = () => { const settings: StoreSettings = { businessName, whatsapp, email, instagram, adminEmails }; saveStoreSettings(settings); void syncStoreSnapshot({ products, categories: categoryList, settings }); setSaved(true); window.setTimeout(() => setSaved(false), 2200); };
  const addAdminEmail = () => { const normalized = newAdminEmail.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || adminEmails.includes(normalized)) return; setAdminEmails([...adminEmails, normalized]); setNewAdminEmail(""); };
  const removeAdminEmail = (value: string) => setAdminEmails(adminEmails.filter(emailAddress => emailAddress !== value));

  return <main className="admin-page">
    <div className="admin-topbar"><Link href="/" className="admin-back"><ArrowLeft size={16} /> Volver a la tienda</Link><span className="admin-mark">NBS<span>.</span> / ADMIN</span></div>
    <section className="admin-shell">
      <span className="eyebrow">Área privada</span><h1>Panel<br /><em>administrativo.</em></h1>
      {loading ? <div className="admin-card"><p>Verificando acceso...</p></div> : !user ? <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso privado</strong><p>Inicia sesión para entrar al área administrativa de Mochilas NBS.</p><button className="button button-dark" onClick={() => startLogin()}>Iniciar sesión</button></div></div> : user.role === "admin" ? <div className="admin-card admin-welcome"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Hola, {user.name || "administrador"}</strong><p>Administra aquí el contenido de tu tienda NBS.</p></div></div> : <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso no autorizado</strong><p>La cuenta <strong>{user.email || "actual"}</strong> no está registrada como administradora.</p><button className="button button-dark" onClick={async () => { await logout(); startLogin(); }}>Cambiar de correo</button></div></div>}
      {user && user.role === "admin" && <><div className="admin-modules" role="tablist" aria-label="Secciones administrativas"><button className={activeSection === "products" ? "is-active" : ""} onClick={() => setActiveSection("products")}><Package size={18} /><span>Productos</span></button><button className={activeSection === "categories" ? "is-active" : ""} onClick={() => setActiveSection("categories")}><Tags size={18} /><span>Categorías</span></button><button className={activeSection === "settings" ? "is-active" : ""} onClick={() => setActiveSection("settings")}><Settings2 size={18} /><span>Configuración</span></button></div>
      <section className="admin-section-panel">
        {activeSection === "products" && <><div className="admin-section-heading"><div><span className="eyebrow">Catálogo</span><h2>{editingProduct || creating ? (editingProduct ? "Editar producto" : "Nuevo producto") : "Productos"}</h2></div>{!editingProduct && !creating && <div className="admin-heading-actions"><button className="button button-light" onClick={() => generateCatalogPdf(products, getStoreSettings())}><FileText size={15} /> Generar catálogo PDF</button><button className="button button-teal" onClick={openNewProduct}><Plus size={15} /> Nuevo producto</button></div>}</div>{editingProduct || creating ? <ProductForm form={form} setForm={setForm} categoryList={categoryList} onSave={saveProduct} onCancel={() => { setEditingProduct(null); setCreating(false); setForm(emptyForm()); }} /> : <div className="admin-product-list">{products.map(product => <div className="admin-product-row" key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><span>{product.category} · {product.collection}</span></div><button className="admin-icon-action" onClick={() => openEditProduct(product)} aria-label={`Editar ${product.name}`}><Edit3 size={15} /></button><button className="admin-icon-action danger" onClick={() => deleteProduct(product.id)} aria-label={`Eliminar ${product.name}`}><Trash2 size={15} /></button><Link href={`/producto/${product.slug}`}>Ver ficha</Link></div>)}</div>}</>}
        {activeSection === "categories" && <><div className="admin-section-heading"><div><span className="eyebrow">Organización</span><h2>Categorías</h2></div></div><div className="admin-category-list">{categoryList.map(category => <span key={category}>{category}{category !== "Todos" && <><button onClick={() => editCategory(category)} aria-label={`Editar ${category}`}><Edit3 size={12} /></button><button onClick={() => deleteCategory(category)} aria-label={`Eliminar ${category}`}><X size={12} /></button></>}</span>)}</div><div className="admin-add-row"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} placeholder={editingCategory ? "Editar categoría" : "Nueva categoría"} onKeyDown={event => { if (event.key === "Enter") saveCategory(); }} /><button className="button button-dark" onClick={saveCategory}><>{editingCategory ? <Save size={15} /> : <Plus size={15} />}</> {editingCategory ? "Guardar" : "Agregar"}</button>{editingCategory && <button className="button button-light" onClick={() => { setEditingCategory(null); setNewCategory(""); }}><X size={15} /> Cancelar</button>}</div></>}
        {activeSection === "settings" && <><div className="admin-section-heading"><div><span className="eyebrow">Tienda</span><h2>Configuración</h2></div></div><div className="admin-form"><label>Nombre del negocio<input value={businessName} onChange={event => setBusinessName(event.target.value)} /></label><label>WhatsApp del negocio<input value={whatsapp} onChange={event => setWhatsapp(event.target.value)} placeholder="Ej. 59170000000" /></label><label>Correo de contacto<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="ventas@tutienda.com" /></label><label>Instagram<input value={instagram} onChange={event => setInstagram(event.target.value)} placeholder="@tu_cuenta" /></label><div className="admin-email-editor"><strong>Administradores adicionales</strong><p>Los usuarios que inicien sesión con estos correos podrán administrar la tienda.</p><div className="admin-add-row"><input type="email" value={newAdminEmail} onChange={event => setNewAdminEmail(event.target.value)} onKeyDown={event => { if (event.key === "Enter") addAdminEmail(); }} placeholder="admin@ejemplo.com" /><button className="button button-light" onClick={addAdminEmail}><Plus size={15} /> Añadir</button></div><div className="admin-color-list">{adminEmails.map(emailAddress => <span key={emailAddress}>{emailAddress}<button type="button" onClick={() => removeAdminEmail(emailAddress)} aria-label={`Eliminar ${emailAddress}`}><X size={12} /></button></span>)}</div></div><p>Estos datos se utilizan en los pedidos y la información pública de la tienda.</p><button className="button button-teal" onClick={saveSettings}>{saved ? <><Check size={15} /> Guardado</> : "Guardar cambios"}</button></div></>}
      </section></>}
    </section>
  </main>;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character] ?? character));

function generateCatalogPdf(products: Product[], settings: StoreSettings) {
  const popup = window.open("", "_blank", "noopener,noreferrer");
  if (!popup) { window.alert("Permite las ventanas emergentes para generar el catálogo PDF."); return; }
  const cards = products.filter(product => product.available).map(product => `<article class="product"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}"><div class="info"><div class="category">${escapeHtml(product.category)}</div><h2>${escapeHtml(product.name)}</h2><p>${escapeHtml(product.description || "")}</p>${product.colors?.length ? `<div class="label">Colores: <span>${escapeHtml(product.colors.join(", "))}</span></div>` : ""}${product.options?.length ? `<div class="prices">${product.options.filter(option => option.name.trim()).map(option => `<div><span>${escapeHtml(option.name)}</span><strong>${escapeHtml(formatPrice(option.price))}</strong></div>`).join("")}</div>` : `<strong class="general-price">${escapeHtml(formatPrice(product.price))}</strong>`}</div></article>`).join("");
  popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(settings.businessName)} · Catálogo</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#17201e;margin:0}.header{display:flex;justify-content:space-between;align-items:end;border-bottom:2px solid #20aea5;padding-bottom:14px;margin-bottom:20px}.header h1{font-size:27px;margin:0}.header p{font-size:11px;color:#64716c;margin:5px 0 0}.header .contact{font-size:10px;text-align:right;color:#64716c}.product{display:grid;grid-template-columns:145px 1fr;gap:18px;padding:0 0 18px;margin-bottom:18px;border-bottom:1px solid #dce5e1;break-inside:avoid}.product img{width:145px;height:145px;object-fit:contain;border-radius:16px;background:#f0f6f4}.category,.label{font-size:10px;color:#20a99f;text-transform:uppercase;letter-spacing:.08em;font-weight:bold}.product h2{font-size:21px;margin:5px 0}.product p{font-size:11px;line-height:1.45;color:#66736d;margin:0 0 10px}.label{color:#66736d;text-transform:none;letter-spacing:0;margin-bottom:9px}.label span{color:#17201e}.prices{display:grid;grid-template-columns:repeat(2,minmax(120px,1fr));gap:6px}.prices div{display:flex;justify-content:space-between;gap:8px;padding:7px 9px;background:#eef8f5;border-radius:7px;font-size:11px}.general-price{font-size:15px}.footer{font-size:9px;color:#7c8983;margin-top:20px}@media print{button{display:none}}</style></head><body><header class="header"><div><h1>${escapeHtml(settings.businessName)}</h1><p>Catálogo de productos</p></div><div class="contact">${escapeHtml(settings.whatsapp || settings.email || "")}</div></header><main>${cards || "<p>No hay productos disponibles.</p>"}</main><div class="footer">Precios y disponibilidad sujetos a confirmación.</div><script>window.onload=function(){setTimeout(function(){window.print()},500)};<\/script></body></html>`);
  popup.document.close();
}

function ProductForm({ form, setForm, categoryList, onSave, onCancel }: { form: Product; setForm: (value: Product) => void; categoryList: string[]; onSave: () => void; onCancel: () => void }) {
  const update = <K extends keyof Product>(key: K, value: Product[K]) => setForm({ ...form, [key]: value });
  const updateOption = (index: number, patch: Partial<ProductOption>) => update("options", form.options.map((option, optionIndex) => optionIndex === index ? { ...option, ...patch } : option));
  const addOption = () => update("options", [...form.options, { id: `option-${Date.now()}`, name: "", price: null }]);
  const removeOption = (index: number) => update("options", form.options.filter((_, optionIndex) => optionIndex !== index));
  const updateGallery = (value: string) => { const gallery = value.split("\n").map(item => item.trim()).filter(Boolean); update("gallery", gallery.length ? gallery : [form.image]); };
  const uploadImages = (files: File[]) => { if (!files.length) return; Promise.all(files.map(file => new Promise<string>(resolve => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.readAsDataURL(file); }))).then(images => setForm({ ...form, image: images[0] ?? form.image, gallery: [...images, ...form.gallery.filter(item => !images.includes(item) && item !== form.image)] })); };
  const addColor = (value: string) => { const color = value.trim(); if (color && !form.colors.some(item => item.toLowerCase() === color.toLowerCase())) update("colors", [...form.colors, color]); };
  const removeColor = (color: string) => update("colors", form.colors.filter(item => item !== color));
  return <div className="admin-product-form">
    <label>Nombre del producto<input value={form.name} onChange={event => update("name", event.target.value)} placeholder="Ej. Set escolar" autoFocus /></label>
    <label>Categoría<select value={form.category} onChange={event => update("category", event.target.value)}>{categoryList.filter(category => category !== "Todos").map(category => <option key={category}>{category}</option>)}</select></label>
    <label>Descripción<textarea value={form.description} onChange={event => update("description", event.target.value)} placeholder="Descripción breve del producto" /></label>
    <label>Precio general (Bs)<input type="number" min="0" value={form.price ?? ""} onChange={event => update("price", event.target.value === "" ? null : Number(event.target.value))} placeholder="Dejar vacío si se confirma por WhatsApp" /></label>
    <label>Foto principal<input value={form.image} onChange={event => update("image", event.target.value)} placeholder="/products/imagen.jpg" /></label>
    <label>Fotos desde la galería <small>Puedes seleccionar varias a la vez</small><input type="file" accept="image/*" multiple onChange={event => uploadImages(Array.from(event.target.files ?? []))} /></label>
    <label>Fotos adicionales <small>Una ruta o URL por línea</small><textarea value={form.gallery.join("\n")} onChange={event => updateGallery(event.target.value)} placeholder="/products/segunda-foto.jpg" /></label>
    <div className="admin-colors-editor"><strong>Colores disponibles</strong><div className="admin-color-add"><input placeholder="Ej. Negro, rosado, azul" onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addColor(event.currentTarget.value); event.currentTarget.value = ""; } }} /><button type="button" className="button button-light" onClick={event => { const input = event.currentTarget.previousElementSibling as HTMLInputElement | null; if (input) { addColor(input.value); input.value = ""; } }}><Plus size={14} /> Añadir color</button></div><div className="admin-color-list">{form.colors.map(color => <span key={color}>{color}<button type="button" onClick={() => removeColor(color)} aria-label={`Eliminar color ${color}`}><X size={12} /></button></span>)}</div></div>
    <div className="admin-options-editor"><div className="admin-field-heading"><strong>Piezas y precios</strong><button type="button" className="button button-light" onClick={addOption}><Plus size={14} /> Añadir pieza</button></div>{form.options.map((option, index) => <div className="admin-option-row" key={option.id}><input value={option.name} onChange={event => updateOption(index, { name: event.target.value })} placeholder="Ej. Mochila" /><input type="number" min="0" value={option.price ?? ""} onChange={event => updateOption(index, { price: event.target.value === "" ? null : Number(event.target.value) })} placeholder="Precio Bs" /><button type="button" className="admin-icon-action danger" onClick={() => removeOption(index)} aria-label="Eliminar pieza"><Trash2 size={14} /></button></div>)}</div>
    <div className="admin-form-actions"><button className="button button-dark" onClick={onCancel}>Cancelar</button><button className="button button-teal" onClick={onSave}><Save size={15} /> Guardar producto</button></div>
  </div>;
}
