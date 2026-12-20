import { describe, expect, it } from "vitest";
import { formatSaleMethodQuantity, normalizeProduct, normalizeProducts } from "../client/src/lib/store";

describe("métodos de venta", () => {
  it("conserva varios métodos con su cantidad y precio", () => {
    const product = normalizeProduct({
      id: "producto-prueba",
      name: "Producto de prueba",
      saleMethods: [
        { id: "wholesale", type: "wholesale", quantity: 12, price: 1100 },
        { id: "pack", type: "pack", quantity: 6, price: 750 },
      ],
    });

    expect(product.saleMethods).toEqual([
      { id: "wholesale", type: "wholesale", quantity: 12, price: 1100 },
      { id: "pack", type: "pack", quantity: 6, price: 750 },
    ]);
    expect(product.price).toBe(1100);
    expect(formatSaleMethodQuantity(product.saleMethods[0])).toBe("Por mayor (12 unidades)");
    expect(formatSaleMethodQuantity(product.saleMethods[1])).toBe("Por pack (6 sets)");
  });

  it("conserva los métodos por unidad y por set", () => {
    const product = normalizeProduct({ id: "producto-tipos", name: "Producto con tipos", saleMethods: [
      { id: "unit", type: "unit", quantity: 1, price: 100 },
      { id: "set", type: "set", quantity: 1, price: 750 },
    ] });

    expect(formatSaleMethodQuantity(product.saleMethods[0])).toBe("Por unidad");
    expect(formatSaleMethodQuantity(product.saleMethods[1])).toBe("Por set");
  });

  it("convierte un producto antiguo en un método por unidad", () => {
    const product = normalizeProduct({ id: "producto-antiguo", name: "Producto antiguo", price: 75 });

    expect(product.saleMethods).toEqual([{ id: "sale-1", type: "unit", quantity: 1, price: 75 }]);
    expect(formatSaleMethodQuantity(product.saleMethods[0])).toBe("Por unidad");
  });

  it("asigna rutas únicas a productos con nombres repetidos", () => {
    const products = normalizeProducts([
      { id: "mochila-azul", name: "Mochila NBS", slug: "mochila-nbs" },
      { id: "mochila-beige", name: "Mochila NBS", slug: "mochila-nbs" },
    ]);

    expect(products.map(product => product.slug)).toEqual(["mochila-nbs", "mochila-nbs-mochila-beige"]);
  });
});
