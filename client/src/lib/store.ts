export type Category = "Todos" | "Mochilas" | "Infantil" | "Con ruedas" | "Loncheras" | "Sets escolares";

export type ProductOption = {
  id: string;
  name: string;
  price: number | null;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Exclude<Category, "Todos">;
  collection: "NBS" | "NBS Collection";
  description: string;
  image: string;
  gallery: string[];
  badge?: string;
  featured?: boolean;
  price: number | null;
  available: boolean;
  options: ProductOption[];
};

export const STORE_CONFIG = {
  businessName: "Mochilas NBS",
  whatsapp: "",
  email: "",
  instagram: "",
};

const setOptions: ProductOption[] = [
  { id: "mochila", name: "Mochila", price: null },
  { id: "lonchera", name: "Lonchera", price: null },
  { id: "estuchera", name: "Estuchera", price: null },
];

export const products: Product[] = [
  {
    id: "layu-set",
    slug: "set-layu-escolar",
    name: "Set LaYu escolar",
    category: "Sets escolares",
    collection: "NBS Collection",
    description: "Set escolar LaYu con mochila, mochila con ruedas, loncheras y estuches a juego.",
    image: "/products/1000198435.jpg",
    gallery: ["/products/1000198435.jpg"],
    badge: "Nuevo",
    featured: true,
    price: null,
    available: true,
    options: setOptions,
  },
  {
    id: "nbs-lavanda-set",
    slug: "set-nbs-collection-lavanda",
    name: "Set NBS Collection Lavanda",
    category: "Mochilas",
    collection: "NBS Collection",
    description: "Set NBS Collection en lavanda con mochila, bolso y accesorios coordinados.",
    image: "/products/1000198256.jpg",
    gallery: ["/products/1000198256.jpg"],
    badge: "NBS Collection",
    featured: true,
    price: null,
    available: true,
    options: setOptions,
  },
];

export const categories: Category[] = ["Todos", "Mochilas", "Infantil", "Con ruedas", "Loncheras", "Sets escolares"];

export function formatPrice(price: number | null) {
  if (price === null) return "Precio por confirmar";
  return `Bs ${new Intl.NumberFormat("es-BO", { maximumFractionDigits: 0 }).format(price)}`;
}
