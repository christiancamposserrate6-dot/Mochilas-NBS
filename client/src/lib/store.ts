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

const standardOptions: ProductOption[] = [
  { id: "mochila", name: "Mochila", price: null },
  { id: "lonchera", name: "Lonchera", price: null },
  { id: "estuchera", name: "Estuchera", price: null },
];

export const products: Product[] = [
  {
    id: "lavanda-set",
    slug: "set-nbs-collection-lavanda",
    name: "Set NBS Collection Lavanda",
    category: "Mochilas",
    collection: "NBS Collection",
    description: "Una composición suave y funcional de mochila, bolso y accesorios en lavanda.",
    image: "/products/1000198161.jpg",
    gallery: ["/products/1000198161.jpg"],
    badge: "NBS Collection",
    featured: true,
    price: null,
    available: true,
    options: standardOptions,
  },
  {
    id: "sonic-ruedas",
    slug: "mochila-con-ruedas-sonic-3",
    name: "Set Sonic",
    category: "Con ruedas",
    collection: "NBS Collection",
    description: "Set escolar Sonic 3 para elegir por pieza: mochila, lonchera o estuchera.",
    image: "/products/1000198163.jpg",
    gallery: ["/products/1000198163.jpg"],
    badge: "Escolar",
    featured: true,
    price: null,
    available: true,
    options: [
      { id: "mochila", name: "Mochila", price: 175 },
      { id: "lonchera", name: "Lonchera", price: 150 },
      { id: "estuchera", name: "Estuchera", price: 75 },
    ],
  },
  {
    id: "minecraft-adventure",
    slug: "set-minecraft-adventures",
    name: "Set Minecraft Adventures",
    category: "Sets escolares",
    collection: "NBS Collection",
    description: "Mochila, cartucheras y accesorios con gráfica Minecraft Adventures.",
    image: "/products/1000198165.jpg",
    gallery: ["/products/1000198165.jpg"],
    badge: "Favorito",
    featured: true,
    price: null,
    available: true,
    options: standardOptions,
  },
  {
    id: "labubu-rosa",
    slug: "coleccion-labubu-rosa",
    name: "Set Labubu Rosa",
    category: "Infantil",
    collection: "NBS Collection",
    description: "Una línea alegre de mochilas, loncheras y estuches para volver a clases.",
    image: "/products/1000198167.jpg",
    gallery: ["/products/1000198167.jpg"],
    badge: "Infantil",
    featured: true,
    price: null,
    available: true,
    options: standardOptions,
  },
];

export const categories: Category[] = ["Todos", "Mochilas", "Infantil", "Con ruedas", "Loncheras", "Sets escolares"];

export function formatPrice(price: number | null) {
  if (price === null) return "Precio por confirmar";
  return `Bs ${new Intl.NumberFormat("es-BO", { maximumFractionDigits: 0 }).format(price)}`;
}
