// Free-to-use photos (Unsplash License — no attribution required).
// Swap any of these URLs with your own product photography whenever it's ready;
// everything that renders an image reads from this single map.
export const CATEGORY_IMAGES = {
  mens: "https://images.unsplash.com/photo-1622005604102-0379d185e9fd?fm=jpg&q=80&w=800&auto=format&fit=crop",
  mens_accessories: "https://images.unsplash.com/photo-1572196223922-d8b7e0ab0b4d?fm=jpg&q=80&w=800&auto=format&fit=crop",
  womens: "https://images.unsplash.com/photo-1616006897093-5e4635c0de35?fm=jpg&q=80&w=800&auto=format&fit=crop",
  womens_accessories: "https://images.unsplash.com/photo-1572196223922-d8b7e0ab0b4d?fm=jpg&q=80&w=800&auto=format&fit=crop",
  accessories: "https://images.unsplash.com/photo-1572196223922-d8b7e0ab0b4d?fm=jpg&q=80&w=800&auto=format&fit=crop",
  couples: "https://images.unsplash.com/photo-1616006897093-5e4635c0de35?fm=jpg&q=80&w=800&auto=format&fit=crop",
};

export const HERO_IMAGE =
    "https://images.unsplash.com/photo-1594269807582-546bd0556c4f?auto=format&fit=crop&fm=jpg&q=85&w=1600"
    
  export function getProductImage(product) {
  if (product?.image) return product.image;
  return CATEGORY_IMAGES[product?.category] || CATEGORY_IMAGES.mens;
}
