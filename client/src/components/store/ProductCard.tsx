import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "wouter";
import { Product, formatPrice, formatSaleMethods } from "@/lib/store";

export default function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product, method?: Product["saleMethods"][number]) => void }) {
  const openProduct = () => window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  return <article className="product-card">
    <Link href={`/producto/${product.slug}`} onClick={openProduct} className="product-image-wrap">
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <img src={product.image} alt={product.name} className="product-image" />
      <span className="product-arrow"><ArrowUpRight size={18} /></span>
    </Link>
    <div className="product-meta"><div><span className="product-category">{product.category}</span><h3><Link href={`/producto/${product.slug}`} onClick={openProduct}>{product.name}</Link></h3></div><button className="quick-add" onClick={() => onAdd(product)} aria-label={`Agregar ${product.name} al carrito`}><Plus size={18} /></button></div>
    <p className="product-price">{formatPrice(product.price)}<small>{formatSaleMethods(product)}</small></p>
  </article>;
}
