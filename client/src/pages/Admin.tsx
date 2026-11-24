import { ArrowLeft, Check, LockKeyhole, Package, Plus, Settings2, Tags } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { categories, products } from "@/lib/store";

type AdminSection = "products" | "categories" | "settings";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>("products");
  const [newCategory, setNewCategory] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [businessName, setBusinessName] = useState("Mochilas NBS");
  const [whatsapp, setWhatsapp] = useState("");
  const [saved, setSaved] = useState(false);

  const saveSettings = () => {
    localStorage.setItem("nbs-admin-settings", JSON.stringify({ businessName, whatsapp }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const addCategory = () => {
    const value = newCategory.trim();
    if (!value || customCategories.includes(value)) return;
    setCustomCategories(current => [...current, value]);
    setNewCategory("");
  };

  return <main className="admin-page">
    <div className="admin-topbar"><Link href="/" className="admin-back"><ArrowLeft size={16} /> Volver a la tienda</Link><span className="admin-mark">NBS<span>.</span> / ADMIN</span></div>
    <section className="admin-shell">
      <span className="eyebrow">Área privada</span>
      <h1>Panel<br /><em>administrativo.</em></h1>
      {loading ? <div className="admin-card"><p>Verificando acceso...</p></div> : !user ? <div className="admin-card"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Acceso privado</strong><p>Inicia sesión para entrar al área administrativa de Mochilas NBS.</p><button className="button button-dark" onClick={() => startLogin()}>Iniciar sesión</button></div></div> : <div className="admin-card admin-welcome"><span className="admin-lock"><LockKeyhole size={19} /></span><div><strong>Hola, {user.name || "administrador"}</strong><p>Administra aquí el contenido de tu tienda NBS.</p></div></div>}

      <div className="admin-modules" role="tablist" aria-label="Secciones administrativas">
        <button className={activeSection === "products" ? "is-active" : ""} onClick={() => setActiveSection("products")}><Package size={18} /><span>Productos</span></button>
        <button className={activeSection === "categories" ? "is-active" : ""} onClick={() => setActiveSection("categories")}><Tags size={18} /><span>Categorías</span></button>
        <button className={activeSection === "settings" ? "is-active" : ""} onClick={() => setActiveSection("settings")}><Settings2 size={18} /><span>Configuración</span></button>
      </div>

      <section className="admin-section-panel">
        {activeSection === "products" && <><div className="admin-section-heading"><div><span className="eyebrow">Catálogo</span><h2>Productos activos</h2></div><span>{products.length} productos</span></div><div className="admin-product-list">{products.map(product => <div className="admin-product-row" key={product.id}><img src={product.image} alt={product.name} /><div><strong>{product.name}</strong><span>{product.category} · {product.collection}</span></div><Link href={`/producto/${product.slug}`}>Ver ficha</Link></div>)}</div></>}
        {activeSection === "categories" && <><div className="admin-section-heading"><div><span className="eyebrow">Organización</span><h2>Categorías</h2></div></div><div className="admin-category-list">{[...categories.filter(item => item !== "Todos"), ...customCategories].map(category => <span key={category}>{category}</span>)}</div><div className="admin-add-row"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} placeholder="Nueva categoría" onKeyDown={event => { if (event.key === "Enter") addCategory(); }} /><button className="button button-dark" onClick={addCategory}><Plus size={15} /> Agregar</button></div></>}
        {activeSection === "settings" && <><div className="admin-section-heading"><div><span className="eyebrow">Tienda</span><h2>Configuración</h2></div></div><div className="admin-form"><label>Nombre del negocio<input value={businessName} onChange={event => setBusinessName(event.target.value)} /></label><label>WhatsApp del negocio<input value={whatsapp} onChange={event => setWhatsapp(event.target.value)} placeholder="Ej. 59170000000" /></label><p>El número se usará para preparar los pedidos. No se ha configurado ningún número por defecto.</p><button className="button button-teal" onClick={saveSettings}>{saved ? <><Check size={15} /> Guardado</> : "Guardar cambios"}</button></div></>}
      </section>
    </section>
  </main>;
}
