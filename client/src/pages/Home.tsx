import { ArrowRight, ChevronDown, Search, Share2, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import CartDrawer, { CartItem } from "@/components/store/CartDrawer";
import ProductCard from "@/components/store/ProductCard";
import StoreHeader from "@/components/store/StoreHeader";
import { Category, Product, useStoreCategories, useStoreProducts } from "@/lib/store";

export default function Home() {
  const products = useStoreProducts();
  const categories = useStoreCategories();
  const [category, setCategory] = useState<Category>("Todos");
  const [sort, setSort] = useState("featured");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const shareCatalog = async () => {
    const shareData = { title: "Catálogo Mochilas NBS", text: "Mira el catálogo de Mochilas NBS", url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(window.location.origin); window.alert("Enlace del catálogo copiado."); }
    } catch { /* el usuario cerró el diálogo de compartir */ }
  };

  const visibleProducts = useMemo(() => {
    const result = products.filter(product =>
      (category === "Todos" || product.category === category) &&
      `${product.name} ${product.description}`.toLowerCase().includes(search.toLowerCase()),
    );
    if (sort === "name") return [...result].sort((a, b) => a.name.localeCompare(b.name));
    return [...result].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [category, search, sort]);

  const addToCart = (product: Product) => {
    setCart(current => {
      const found = current.find(item => item.product.id === product.id);
      return found
        ? current.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { product, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateCart = (id: string, quantity: number) => {
    setCart(current => quantity < 1
      ? current.filter(item => item.product.id !== id)
      : current.map(item => item.product.id === id ? { ...item, quantity } : item));
  };

  return <div className="store-shell">
    <StoreHeader cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} onCart={() => setCartOpen(true)} />
    <main>
      <section className="simple-hero">
        <div className="simple-hero-copy">
          <span className="eyebrow">Mochilas NBS</span>
          <h1>Tu próxima<br /><em>mochila</em> está aquí.</h1>
          <p>Modelos para el colegio, el día a día y cada aventura.</p>
          <div className="hero-actions"><a href="#catalogo" className="button button-dark">Ver catálogo <ArrowRight size={16} /></a><button className="button button-light" onClick={shareCatalog}><Share2 size={16} /> Compartir catálogo</button></div>
        </div>
        <div className="simple-hero-image"><img src="/products/1000198435.jpg" alt="Set LaYu escolar NBS" /><span>DISEÑOS QUE VAN CONTIGO</span></div>
      </section>

      <section className="quick-categories" id="colecciones">
        <div><span className="eyebrow">Comprar por categoría</span><h2>Encuentra lo que necesitas.</h2></div>
        <div className="category-links">
          <button className={category === "Todos" ? "active" : ""} onClick={() => { setCategory("Todos"); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }}>Todo</button>
          <button onClick={() => { setCategory("Mochilas"); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }}>Mochilas</button>
          <button onClick={() => { setCategory("Infantil"); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }}>Infantil</button>
          <button onClick={() => { setCategory("Con ruedas"); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }}>Con ruedas</button>
          <button onClick={() => { setCategory("Sets escolares"); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); }}>Sets escolares</button>
        </div>
      </section>

      <section className="catalog-section simple-catalog" id="catalogo">
        <div className="catalog-head"><div><span className="eyebrow">Catálogo NBS</span><h2>{category === "Todos" ? "Todos los productos" : category}</h2></div><span className="result-count">{visibleProducts.length} productos</span></div>
        <div className="catalog-controls"><div className="category-scroll">{categories.map(item => <button key={item} className={item === category ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="control-actions"><div className="search-wrap"><Search size={15} /><input id="catalog-search" placeholder="Buscar" value={search} onChange={event => setSearch(event.target.value)} aria-label="Buscar productos" /></div><button className={`filter-toggle ${filterOpen ? "active" : ""}`} onClick={() => setFilterOpen(value => !value)}><SlidersHorizontal size={15} /> Ordenar <ChevronDown size={13} /></button></div></div>
        {filterOpen && <div className="filter-panel"><span>Ordenar por</span><button className={sort === "featured" ? "active" : ""} onClick={() => setSort("featured")}>Destacados</button><button className={sort === "name" ? "active" : ""} onClick={() => setSort("name")}>Nombre A–Z</button></div>}
        <div className="product-grid">{visibleProducts.map(product => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}</div>
        {visibleProducts.length === 0 && <div className="empty-results"><h3>No encontramos ese producto.</h3><button className="button button-dark" onClick={() => { setSearch(""); setCategory("Todos"); }}>Ver todo</button></div>}
      </section>
    </main>
    <footer className="simple-footer"><strong>NBS<span>.</span></strong><span>Precios y disponibilidad por confirmar.</span><Link href="#catalogo">Ver catálogo <ArrowRight size={14} /></Link></footer>
    <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdate={updateCart} onRemove={id => updateCart(id, 0)} />
  </div>;
}
