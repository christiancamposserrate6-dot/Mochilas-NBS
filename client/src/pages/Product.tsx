import { ArrowLeft, ChevronRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { useLayoutEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { Product, formatPrice, formatSaleMethodQuantity, normalizeProduct, useStoreProducts } from "@/lib/store";
import StoreHeader from "@/components/store/StoreHeader";
import CartDrawer, { CartItem } from "@/components/store/CartDrawer";
import ProductCard from "@/components/store/ProductCard";

export default function ProductPage() {
  const [, params] = useRoute("/producto/:slug");
  const products = useStoreProducts();
  const rawProduct = products.find(item => item.slug === params?.slug);
  const product = rawProduct ? normalizeProduct(rawProduct) : undefined;
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState(product?.options[0]?.id ?? "");
  const [selectedSaleMethodId, setSelectedSaleMethodId] = useState(product?.saleMethods[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [product?.slug]);

  if (!product) return <div className="not-found"><Link href="/">Volver a la tienda</Link><h1>Este producto no está disponible.</h1></div>;

  const selectedOption = product.options.find(option => option.id === selectedOptionId) ?? product.options[0];
  const selectedSaleMethod = product.saleMethods.find(method => method.id === selectedSaleMethodId) ?? product.saleMethods[0];
  const addProductToCart = (item: Product, method = item.saleMethods[0], amount = 1) => {
    setCart(current => {
      const found = current.find(row => row.product.id === item.id && row.saleMethod.id === method.id);
      return found
        ? current.map(row => row.product.id === item.id && row.saleMethod.id === method.id ? { ...row, quantity: row.quantity + amount } : row)
        : [...current, { product: { ...item, price: method.price, saleMethods: [method] }, saleMethod: method, quantity: amount }];
    });
    setCartOpen(true);
  };
  const addSelectedOption = () => addProductToCart({
    ...product,
    id: `${product.id}-${selectedOption.id}-${selectedSaleMethod.id}`,
    name: `${product.name} · ${selectedOption.name}`,
    price: selectedSaleMethod.price ?? selectedOption.price,
    options: [selectedOption],
  }, selectedSaleMethod, quantity);
  const update = (id: string, amount: number) => setCart(current => amount < 1
    ? current.filter(item => item.product.id !== id)
    : current.map(item => item.product.id === id ? { ...item, quantity: amount } : item));
  const related = products.filter(item => item.id !== product.id && item.collection === product.collection).slice(0, 3);

  return <div className="store-shell"><StoreHeader cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} onCart={() => setCartOpen(true)} /><main className="product-page">
    <div className="breadcrumb"><Link href="/">Inicio</Link><ChevronRight size={14} /><Link href="/#catalogo">Catálogo</Link><ChevronRight size={14} /><span>{product.name}</span></div>
    <Link href="/#catalogo" className="back-link"><ArrowLeft size={16} /> Volver al catálogo</Link>
    <div className="product-layout"><div className={`product-gallery product-gallery-${product.id}`}><div className="product-visual-stage"><div className="product-main-image"><img src={product.gallery[selectedImage] ?? product.image} alt={product.name} /></div></div><div className="thumbnail-row">{product.gallery.map((image, index) => <button className={index === selectedImage ? "is-selected" : ""} key={`${image}-${index}`} onClick={() => setSelectedImage(index)}><img src={image} alt={`${product.name} vista ${index + 1}`} /></button>)}</div></div>
      <div className="product-detail"><span className="eyebrow">{product.collection} / {product.category}</span><h1>{product.name}</h1><p className="detail-price">{formatPrice(selectedSaleMethod.price ?? selectedOption.price)}<small>{formatSaleMethodQuantity(selectedSaleMethod.quantity)}</small></p><div className="detail-rule" /><p className="detail-description">{product.description}</p>{product.colors.length > 0 && <div className="product-colors"><strong>Colores disponibles</strong><div>{product.colors.map(color => <span key={color}>{color}</span>)}</div></div>}
        <div className="option-heading"><strong>Selecciona el método de venta</strong><span>{product.saleMethods.length} {product.saleMethods.length === 1 ? "opción" : "opciones"}</span></div>
        <div className="product-options sale-method-options">{product.saleMethods.map(method => <button key={method.id} className={`product-option ${method.id === selectedSaleMethod.id ? "is-selected" : ""}`} onClick={() => setSelectedSaleMethodId(method.id)}><span><i />{formatSaleMethodQuantity(method.quantity)}</span><strong>{formatPrice(method.price)}</strong></button>)}</div>
        <div className="option-heading"><strong>Selecciona una pieza</strong><span>1. Elige tu producto</span></div>
        <div className="product-options">{product.options.map(option => <button key={option.id} className={`product-option ${option.id === selectedOption.id ? "is-selected" : ""}`} onClick={() => setSelectedOptionId(option.id)}><span><i />{option.name}</span><strong>{formatPrice(option.price)}</strong></button>)}</div>
        <div className="availability"><span className="availability-dot" /> Disponible para confirmar</div><div className="purchase-row"><div className="quantity-control large"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Disminuir cantidad"><Minus size={16} /></button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Aumentar cantidad"><Plus size={16} /></button></div><button className="button button-teal purchase-button" onClick={addSelectedOption}><ShoppingBag size={17} /> Agregar al carrito</button></div><p className="detail-note">Puedes elegir las piezas por separado. El pedido final se confirma por WhatsApp.</p>
      </div></div>
    <section className="related-section"><div className="section-heading"><div><span className="eyebrow">También puede interesarte</span><h2>Más de {product.collection}</h2></div><Link href="/#catalogo" className="text-link">Ver todo <ArrowLeft size={16} className="rotate-180" /></Link></div><div className="related-grid">{related.map(item => <ProductCard key={item.id} product={item} onAdd={addProductToCart} />)}</div></section>
  </main><CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdate={update} onRemove={id => update(id, 0)} /></div>;
}
