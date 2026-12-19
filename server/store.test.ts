import { describe, expect, it } from "vitest";
import { formatSaleMethodQuantity, normalizeProduct } from "../client/src/lib/store";

describe("métodos de venta", () => {
  it("conserva varios métodos con su cantidad y precio", () => {
    const product = normalizeProduct({
      id: "producto-prueba",
      name: "Producto de prueba",
      saleMethods: [
        { id: "half-dozen", quantity: 6, price: 180 },
        { id: "dozen", quantity: 12, price: 330 },
      ],
    });

    expect(product.saleMethods).toEqual([
      { id: "half-dozen", quantity: 6, price: 180 },
      { id: "dozen", quantity: 12, price: 330 },
    ]);
    expect(product.price).toBe(180);
    expect(formatSaleMethodQuantity(product.saleMethods[1].quantity)).toBe("Venta por docena (12 unidades)");
  });

  it("convierte un producto antiguo en un método por unidad", () => {
    const product = normalizeProduct({ id: "producto-antiguo", name: "Producto antiguo", price: 75 });

    expect(product.saleMethods).toEqual([{ id: "sale-1", quantity: 1, price: 75 }]);
    expect(formatSaleMethodQuantity(product.saleMethods[0].quantity)).toBe("Venta por unidad");
  });
});
