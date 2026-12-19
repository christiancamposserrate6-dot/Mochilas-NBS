import { Minus, Plus, Send, Trash2, X } from "lucide-react";
import { Product, SaleMethod, formatPrice, formatSaleMethodQuantity, useStoreSettings } from "@/lib/store";

export type CartItem = { product: Product; saleMethod: SaleMethod; quantity: number };

export default function CartDrawer({ open, items, onClose, onUpdate, onRemove }: { open: boolean; items: CartItem[]; onClose: () => void; onUpdate: (id: string, quantity: number) => void; onRemove: (id: string) => void }) {
  const settings = useStoreSettings();
  const hasPendingPrice = items.some(({ saleMethod }) => saleMethod.price === null);
  const total = items.reduce((sum, item) => sum + (item.saleMethod.price ?? 0) * item.quantity, 0);
  const message = [
    `Hola, quiero realizar este pedido en ${settings.businessName}:`,
    ...items.map(({ product, saleMethod, quantity }) => `• ${product.name} | ${formatSaleMethodQuantity(saleMethod.quantity)} | Paquetes: ${quantity} | Precio del método: ${formatPrice(saleMethod.price)} | Subtotal: ${saleMethod.price === null ? "Por confirmar" : formatPrice(saleMethod.price * quantity)}`),
    `Total: ${hasPendingPrice ? "Por confirmar" : formatPrice(total)}`,
  ].join("\n");
  const whatsappUrl = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}` : "";

  return <>
    {open && <button className="drawer-backdrop" aria-label="Cerrar carrito" onClick={onClose} />}
    <aside className={`cart-drawer ${open ? "is-open" : ""}`} aria-label="Carrito de compras">
      <div className="drawer-heading"><div><span className="eyebrow">Tu selección</span><h2>Carrito <span>({items.length})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Cerrar carrito"><X size={20} /></button></div>
      {items.length === 0 ? <div className="empty-cart"><div className="empty-bag">NBS</div><h3>Tu carrito está vacío</h3><p>Explora las colecciones y guarda tus favoritos aquí.</p><button className="button button-dark" onClick={onClose}>Ver catálogo</button></div> : <>
        <div className="cart-items">{items.map(({ product, saleMethod, quantity }) => <div className="cart-item" key={`${product.id}-${saleMethod.id}`}>
          <img src={product.image} alt={product.name} />
          <div className="cart-item-info"><div className="cart-item-top"><div><strong>{product.name}</strong><span>{formatPrice(saleMethod.price)}</span><small>{formatSaleMethodQuantity(saleMethod.quantity)}</small></div><button className="remove-button" onClick={() => onRemove(product.id)} aria-label={`Eliminar ${product.name}`}><Trash2 size={16} /></button></div>
            <div className="quantity-control"><button onClick={() => onUpdate(product.id, quantity - 1)} aria-label="Disminuir cantidad"><Minus size={14} /></button><span>{quantity}</span><button onClick={() => onUpdate(product.id, quantity + 1)} aria-label="Aumentar cantidad"><Plus size={14} /></button></div>
          </div>
        </div>)}</div>
        <div className="cart-summary"><div><span>Subtotal</span><strong>{hasPendingPrice ? "Por confirmar" : formatPrice(total)}</strong></div><p>El precio final se confirma por WhatsApp antes de cerrar el pedido.</p><button className="button button-teal full-width" disabled={!settings.whatsapp} onClick={() => { if (whatsappUrl) window.open(whatsappUrl, "_blank"); }}><Send size={16} />{settings.whatsapp ? "Enviar pedido por WhatsApp" : "WhatsApp pendiente de configurar"}</button></div>
      </>}
    </aside>
  </>;
}
