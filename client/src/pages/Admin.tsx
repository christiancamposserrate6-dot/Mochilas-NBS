import { ArrowLeft, Check, Edit3, LockKeyhole, Package, Plus, Save, Settings2, Tags, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Product, ProductOption, getStoreSettings, loadStoreSnapshot, saveCategories, saveProducts, saveStoreSettings, syncStoreSnapshot, useStoreCategories, useStoreProducts } from "@/lib/store";

type AdminSection = "products" | "categories" | "settings";
const emptyOptions: ProductOption[] = [{ id: "mochila", name: "Mochila", price: null }, { id: "lonchera", name: "Lonchera", price: null }, { id: "estuchera", name: "Estuchera", price: null }];
const emptyForm = (): Product => ({ id: `product-${Date.now()}`, slug: "", name: "", category: "Mochilas", collection: "NBS Collection", description: "", image: "/products/1000198435.jpg", gallery: ["/products/1000198435.jpg"], colors: [], price: null, available: true, options: emptyOptions });
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9áéíóúñü]+/gi, "-").replace(/^-|-$/g, "");

export default function AdminPage() {
  const { user, loading } = useAuth();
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
  const saveSettings = () => { const settings = { businessName, whatsapp, email, instagram }; saveStoreSettings(settings); void syncStoreSnapshot({ products, categories: categoryList, settings }); setSaved(true); window.setTimeout(() => setSaved(false), 2200); };

  return <main className="admin-page">
    <div className="admin-topbar"><Link href="/" className="admin-back"><ArrowLeft size={16} /> Volver a la tienda</Link><span className="admin-mark">NBS<span>.</span> / ADMIN</span></div>
    <section className="admin-shell">
      <span className="eyebrow">Área privada</span><h1>Panel<br /><em>administrativo.</em></h1>
      {loading ? <div className="admin-card"><p>Verificando acceso...</p></div> : !user ? <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso privado</strong><p>Inicia sesión para entrar al área administrativa de Mochilas NBS.</p><button className="button button-dark" onClick={() => startLogin()}>Iniciar sesión</button></div></div> : <div className="admin-card admin-welcome"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Hola, {user.name || "administrador"}</strong><p>Administra aquí el contenido de tu tienda NBS.</p></div></div>}
      {user && <><div className="admin-modules" role="tablist" aria-label="Secciones administrativas"><button className={activeSection === "products" ? "is-active" : ""} onClick={() => setActiveSection("products")}><Package size={18} /><span>Productos</span></button><button className={activeSection === "categories" ? "is-active" : ""} onClick={() => setActiveSection("categories")}><Tags size={18} /><span>Categorías</span></button><button className={activeSection === "settings" ? "is-active" : ""} onClick={() => setActiveSection("settings")}><Settings2 size={18} /><span>Configuración</span></button></div>
      <section className="admin-section-panel">
        {activeSection === "products" && <><div className="admin-section-heading"><div><span className="eyebrow">Catálogo</span><h2>{editingProduct || creating ? (editingProduct ? "Editar producto" : "Nuevo producto") : "Productos"}</h2></div>{!editingProduct && !creating && <button className="button button-teal" onClick={openNewProduct}><Plus size={15} /> Nuevo producto</button>}</div>{editingProduct || creating ? <ProductForm form={form} setForm={setForm} categoryList={categoryList} onSave={saveProduct} onCancel={() => { setEditingProduct(null); setCreating(false); setForm(emptyForm()); }} /> : <div className="admin-product-list">{products.map(product => <div className="admin-product-row" key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><span>{product.category} · {product.collection}</span></div><button className="admin-icon-action" onClick={() => openEditProduct(product)} aria-label={`Editar ${product.name}`}><Edit3 size={15} /></button><button className="admin-icon-action danger" onClick={() => deleteProduct(product.id)} aria-label={`Eliminar ${product.name}`}><Trash2 size={15} /></button><Link href={`/producto/${product.slug}`}>Ver ficha</Link></div>)}</div>}</>}
        {activeSection === "categories" && <><div className="admin-section-heading"><div><span className="eyebrow">Organización</span><h2>Categorías</h2></div></div><div className="admin-category-list">{categoryList.map(category => <span key={category}>{category}{category !== "Todos" && <><button onClick={() => editCategory(category)} aria-label={`Editar ${category}`}><Edit3 size={12} /></button><button onClick={() => deleteCategory(category)} aria-label={`Eliminar ${category}`}><X size={12} /></button></>}</span>)}</div><div className="admin-add-row"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} placeholder={editingCategory ? "Editar categoría" : "Nueva categoría"} onKeyDown={event => { if (event.key === "Enter") saveCategory(); }} /><button className="button button-dark" onClick={saveCategory}><>{editingCategory ? <Save size={15} /> : <Plus size={15} />}</> {editingCategory ? "Guardar" : "Agregar"}</button>{editingCategory && <button className="button button-light" onClick={() => { setEditingCategory(null); setNewCategory(""); }}><X size={15} /> Cancelar</button>}</div></>}
        {activeSection === "settings" && <><div className="admin-section-heading"><div><span className="eyebrow">Tienda</span><h2>Configuración</h2></div></div><div className="admin-form"><label>Nombre del negocio<input value={businessName} onChange={event => setBusinessName(event.target.value)} /></label><label>WhatsApp del negocio<input value={whatsapp} onChange={event => setWhatsapp(event.target.value)} placeholder="Ej. 59170000000" /></label><label>Correo de contacto<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="ventas@tutienda.com" /></label><label>Instagram<input value={instagram} onChange={event => setInstagram(event.target.value)} placeholder="@tu_cuenta" /></label><p>Estos datos se utilizan en los pedidos y la información pública de la tienda.</p><button className="button button-teal" onClick={saveSettings}>{saved ? <><Check size={15} /> Guardado</> : "Guardar cambios"}</button></div></>}
      </section></>}
    </section>
  </main>;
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
