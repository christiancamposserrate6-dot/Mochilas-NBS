import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function StoreHeader({ cartCount, onCart }: { cartCount: number; onCart: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [, navigate] = useLocation();

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="mobile-menu-button" aria-label="Abrir menú" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
        <Link href="/" className="wordmark" aria-label="Mochilas NBS, inicio">
          <img src="/products/1000198181.jpg" alt="" />
          <span>NBS<span className="wordmark-dot">.</span></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`}>
          <button className="mobile-close" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)}><X size={21} /></button>
          <a href="#colecciones" onClick={() => setMenuOpen(false)}>Colecciones</a>
          <a href="#catalogo" onClick={() => setMenuOpen(false)}>Catálogo</a>
          <a href="#nosotros" onClick={() => setMenuOpen(false)}>NBS / Nosotros</a>
          <Link href="/admin" onClick={() => setMenuOpen(false)}>Panel administrativo</Link>
        </nav>
        <div className="header-actions">
          <button aria-label="Buscar productos" onClick={() => { navigate("/#catalogo"); setTimeout(() => document.getElementById("catalog-search")?.focus(), 50); }}><Search size={19} /></button>
          <button className="cart-button" aria-label={`Abrir carrito, ${cartCount} productos`} onClick={onCart}><ShoppingBag size={19} /><span>{cartCount}</span></button>
        </div>
      </div>
    </header>
  );
}
