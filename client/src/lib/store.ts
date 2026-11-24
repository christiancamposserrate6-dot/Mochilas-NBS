export type Category = "Todos" | "Mochilas" | "Infantil" | "Con ruedas" | "Loncheras" | "Sets escolares";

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
};

export const STORE_CONFIG = {
  businessName: "Mochilas NBS",
  whatsapp: "",
  email: "",
  instagram: "",
};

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
  },
  {
    id: "sonic-ruedas",
    slug: "mochila-con-ruedas-sonic-3",
    name: "Mochila con ruedas Sonic 3",
    category: "Con ruedas",
    collection: "NBS Collection",
    description: "Diseño escolar con ruedas y estampado Sonic 3. Disponible para confirmar.",
    image: "/products/1000198163.jpg",
    gallery: ["/products/1000198163.jpg"],
    badge: "Escolar",
    featured: true,
    price: null,
    available: true,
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
  },
  {
    id: "labubu-rosa",
    slug: "coleccion-labubu-rosa",
    name: "Colección Labubu Rosa",
    category: "Infantil",
    collection: "NBS Collection",
    description: "Una línea alegre de mochilas, loncheras y estuches para volver a clases.",
    image: "/products/1000198167.jpg",
    gallery: ["/products/1000198167.jpg"],
    badge: "Infantil",
    featured: true,
    price: null,
    available: true,
  },
  {
    id: "nbs-montana",
    slug: "mochila-nbs-montana",
    name: "Mochila NBS Montaña",
    category: "Mochilas",
    collection: "NBS",
    description: "La identidad NBS en una mochila lista para acompañar cada día.",
    image: "/products/1000198181.jpg",
    gallery: ["/products/1000198181.jpg", "/products/1000198161.jpg"],
    badge: "NBS",
    price: null,
    available: true,
  },
  {
    id: "labubu-set",
    slug: "set-escolar-labubu",
    name: "Set escolar Labubu",
    category: "Sets escolares",
    collection: "NBS Collection",
    description: "Set escolar coordinado con mochila, lonchera y estuche a juego.",
    image: "/products/1000198252.jpg",
    gallery: ["/products/1000198252.jpg", "/products/1000198167.jpg"],
    badge: "Nuevo",
    price: null,
    available: true,
  },
];

export const categories: Category[] = ["Todos", "Mochilas", "Infantil", "Con ruedas", "Loncheras", "Sets escolares"];

export function formatPrice(price: number | null) {
  if (price === null) return "Precio por confirmar";
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(price);
}
