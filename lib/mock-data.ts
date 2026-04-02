import type { Category, Product } from "./types";

export const categories: Category[] = [
  { id: "1", name: "Body Oils", slug: "body-oils" },
  { id: "2", name: "Reed Diffusers", slug: "reed-diffusers" },
  { id: "3", name: "Car Diffusers", slug: "car-diffusers" },
];

export const products: Product[] = [
  // Body Oils
  {
    id: "1",
    name: "Tropical Breeze Body Oil",
    slug: "tropical-breeze-body-oil",
    description:
      "A refreshing blend of tropical fruits and warm florals that transports you to sun-drenched shores. Notes of mango, coconut and hibiscus leave skin luminous and lightly scented all day.",
    price: 12000,
    category_id: "1",
    stock_quantity: 25,
    images: [],
    featured: true,
    size: "100ml",
    scent: "Tropical Breeze",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Signature Body Oil",
    slug: "signature-body-oil",
    description:
      "Our iconic scent. A sophisticated blend of warm musks, vanilla and light woodsy notes. Deeply nourishing and long-lasting — this is the fragrance that defines Zai Olea.",
    price: 12000,
    category_id: "1",
    stock_quantity: 30,
    images: [],
    featured: true,
    size: "100ml",
    scent: "Signature",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Dark Leather Body Oil",
    slug: "dark-leather-body-oil",
    description:
      "Bold and intoxicating. Rich notes of leather, oud and dark amber create a statement scent that lingers beautifully on skin. For those who wear their confidence.",
    price: 12000,
    category_id: "1",
    stock_quantity: 20,
    images: [],
    featured: true,
    size: "100ml",
    scent: "Dark Leather",
    created_at: new Date().toISOString(),
  },
  // Reed Diffusers
  {
    id: "4",
    name: "Signature Reed Diffuser",
    slug: "signature-reed-diffuser",
    description:
      "Fill your space with our beloved Signature scent. Warm musks and subtle vanilla create an inviting atmosphere that greets you at the door and lingers through every room.",
    price: 12000,
    category_id: "2",
    stock_quantity: 15,
    images: [],
    featured: true,
    size: "100ml",
    scent: "Signature",
    created_at: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Pure Blossom Reed Diffuser",
    slug: "pure-blossom-reed-diffuser",
    description:
      "Light and airy. Delicate notes of white flowers, peony and fresh linen create a clean, uplifting ambiance perfect for living spaces and bedrooms.",
    price: 12000,
    category_id: "2",
    stock_quantity: 18,
    images: [],
    featured: false,
    size: "100ml",
    scent: "Pure Blossom",
    created_at: new Date().toISOString(),
  },
  // Car Diffusers
  {
    id: "6",
    name: "Signature Car Diffuser",
    slug: "signature-car-diffuser",
    description:
      "Bring the Zai Olea Signature experience to every drive. Long-lasting scent in a sleek, compact design that clips to any vent.",
    price: 3500,
    category_id: "3",
    stock_quantity: 40,
    images: [],
    featured: false,
    size: "10ml",
    scent: "Signature",
    created_at: new Date().toISOString(),
  },
  {
    id: "7",
    name: "Pure Blossom Car Diffuser",
    slug: "pure-blossom-car-diffuser",
    description:
      "Fresh florals and clean linen for a serene daily commute. Our Pure Blossom scent in a travel-ready, vent-clip format.",
    price: 3500,
    category_id: "3",
    stock_quantity: 35,
    images: [],
    featured: false,
    size: "10ml",
    scent: "Pure Blossom",
    created_at: new Date().toISOString(),
  },
];
