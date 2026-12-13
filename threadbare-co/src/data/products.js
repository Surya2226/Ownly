export const MENS_COLORS = [
  { name: "Olive", hex: "#5C6B47" },
  { name: "Black", hex: "#0A0A0A" },
  { name: "Cream", hex: "#EFEAE0" },
  { name: "Rust", hex: "#9C5F3C" },
  { name: "Stone", hex: "#A8A296" },
];

export const WOMENS_COLORS = [
  { name: "Blush", hex: "#F4A7B9" },
  { name: "Lavender", hex: "#C4B5E0" },
  { name: "White", hex: "#FAFAFA" },
  { name: "Sage", hex: "#8FAF8C" },
  { name: "Dusty Rose", hex: "#D4847A" },
];

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
export const STYLES = ["Crew Neck", "V-Neck", "Oversized", "Slim Fit"];
export const WOMENS_STYLES = ["Crop Top", "Fitted V-Neck", "Oversized", "Off-Shoulder"];

export const MENS_PRODUCTS = [
  { id: "m1", name: "Fieldwork Tee", style: "Crew Neck", price: 24, colorIdx: [0, 1, 4], tag: "Bestseller", category: "mens" },
  { id: "m2", name: "Notch Tee", style: "V-Neck", price: 26, colorIdx: [1, 2], tag: "New", category: "mens" },
  { id: "m3", name: "Drift Oversized", style: "Oversized", price: 29, colorIdx: [3, 1, 0], tag: "", category: "mens" },
  { id: "m4", name: "Anchor Slim", style: "Slim Fit", price: 25, colorIdx: [2, 4, 1], tag: "", category: "mens" },
  { id: "m5", name: "Lowtide Tee", style: "Crew Neck", price: 24, colorIdx: [4, 0], tag: "", category: "mens" },
  { id: "m6", name: "Ridgeline Tee", style: "Oversized", price: 28, colorIdx: [1, 3], tag: "New", category: "mens" },
].map((p) => ({ ...p, colors: p.colorIdx.map((i) => MENS_COLORS[i]), in_stock: true }));

export const WOMENS_PRODUCTS = [
  { id: "w1", name: "Bloom Crop", style: "Crop Top", price: 26, colorIdx: [0, 2, 4], tag: "Bestseller", category: "womens" },
  { id: "w2", name: "Petal V-Neck", style: "Fitted V-Neck", price: 24, colorIdx: [1, 0], tag: "New", category: "womens" },
  { id: "w3", name: "Cloud Oversized", style: "Oversized", price: 28, colorIdx: [2, 1, 3], tag: "", category: "womens" },
  { id: "w4", name: "Aurora Off-Shoulder", style: "Off-Shoulder", price: 30, colorIdx: [0, 4], tag: "New", category: "womens" },
  { id: "w5", name: "Soft Crew", style: "Crew Neck", price: 24, colorIdx: [3, 1, 2], tag: "", category: "womens" },
  { id: "w6", name: "Whisper Tee", style: "Fitted V-Neck", price: 25, colorIdx: [4, 0], tag: "", category: "womens" },
].map((p) => ({ ...p, colors: p.colorIdx.map((i) => WOMENS_COLORS[i]), in_stock: true }));

export const MENS_ACCESSORIES = [
  { id: "ma1", name: "Canvas Cap", category: "mens_accessories", price: 16, tag: "Popular", color: "#0A0A0A", in_stock: true },
  { id: "ma2", name: "Webbing Belt", category: "mens_accessories", price: 14, tag: "", color: "#5C6B47", in_stock: true },
  { id: "ma3", name: "Crew Socks (3-pack)", category: "mens_accessories", price: 12, tag: "", color: "#A8A296", in_stock: true },
  { id: "ma4", name: "Leather Wallet", category: "mens_accessories", price: 28, tag: "New", color: "#9C5F3C", in_stock: true },
];

export const WOMENS_ACCESSORIES = [
  { id: "wa1", name: "Mini Tote Bag", category: "womens_accessories", price: 18, tag: "Popular", color: "#F4A7B9", in_stock: true },
  { id: "wa2", name: "Scrunchie Set", category: "womens_accessories", price: 9, tag: "New", color: "#C4B5E0", in_stock: true },
  { id: "wa3", name: "Beaded Bracelet", category: "womens_accessories", price: 11, tag: "", color: "#D4847A", in_stock: true },
  { id: "wa4", name: "Crossbody Bag", category: "womens_accessories", price: 35, tag: "New", color: "#8FAF8C", in_stock: false },
];

// Kept for backward compatibility with any code still importing ACCESSORIES
export const ACCESSORIES = [...MENS_ACCESSORIES, ...WOMENS_ACCESSORIES];

export const COUPLE_BUNDLES = [
  { id: "c1", name: "Northbound Set", price: 46, hisColor: MENS_COLORS[1], herColor: WOMENS_COLORS[2], tagline: "His: 'NORTH' · Hers: 'BOUND'" },
  { id: "c2", name: "Orbit Set", price: 48, hisColor: MENS_COLORS[0], herColor: WOMENS_COLORS[0], tagline: "Matching tones, mirrored print" },
  { id: "c3", name: "Salt & Pepper", price: 44, hisColor: MENS_COLORS[1], herColor: WOMENS_COLORS[4], tagline: "Contrast pairing, same motif" },
  { id: "c4", name: "Quiet Hours", price: 50, hisColor: MENS_COLORS[4], herColor: WOMENS_COLORS[0], tagline: "Embroidered initials, both sides" },
];

export const TESTIMONIALS = [
  { name: "Priya R.", quote: "Ordered a couple set for our anniversary — the print quality held up after a dozen washes.", rating: 5 },
  { name: "Arvind K.", quote: "Used the design studio on my phone in ten minutes. Shirt arrived looking exactly like the preview.", rating: 5 },
  { name: "Meera S.", quote: "Fabric is genuinely heavier than I expected for the price. Reordering for the whole team.", rating: 4 },
  { name: "Divya N.", quote: "The women's crop tops fit beautifully. Will definitely order again!", rating: 5 },
  { name: "Rohit P.", quote: "Love the customization — my office team loved the matching tees.", rating: 4 },
];

export const MOCK_ORDERS = [
  { id: "OW-1042", date: "Jun 14, 2026", status: "Delivered", items: "Fieldwork Tee × 2", total: 48 },
  { id: "OW-1038", date: "Jun 02, 2026", status: "Shipped", items: "Northbound Set", total: 46 },
  { id: "OW-1029", date: "May 21, 2026", status: "Processing", items: "Custom Design", total: 29 },
];

export const STATUS_TONE = { Delivered: "olive", Shipped: "ink", Processing: "cream" };

// Sample products for homepage showcase
export const SAMPLE_TEES = [
  { id: "s1", name: "Fieldwork Tee", color: MENS_COLORS[0], price: 24, tag: "Bestseller" },
  { id: "s2", name: "Bloom Crop", color: WOMENS_COLORS[0], price: 26, tag: "Women's Pick" },
  { id: "s3", name: "Drift Oversized", color: MENS_COLORS[3], price: 29, tag: "Trending" },
  { id: "s4", name: "Cloud Oversized", color: WOMENS_COLORS[2], price: 28, tag: "New" },
];
