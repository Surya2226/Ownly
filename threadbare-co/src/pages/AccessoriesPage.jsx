import React, { useState } from "react";
import {
  Box, Grid, Typography, Chip, Card, CardContent, Button, Tabs, Tab, IconButton,
} from "@mui/material";
import { ShoppingCart, Favorite, FavoriteBorder } from "@mui/icons-material";
import { C } from "../theme.js";
import { MENS_ACCESSORIES, WOMENS_ACCESSORIES, COUPLE_BUNDLES } from "../data/products.js";

function AccessoryGrid({ items, onAddToCart, onToggleWishlist, isWishlisted }) {
  if (items.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 8 }}>
        <Typography color="text.secondary">No accessories in this category yet.</Typography>
      </Box>
    );
  }
  return (
    <Grid container spacing={3}>
      {items.map((item) => {
        const wishlisted = isWishlisted ? isWishlisted(item.id) : false;
        return (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
            <Card elevation={0} sx={{ borderRadius: 3, position: "relative", opacity: item.in_stock === false ? 0.6 : 1, transition: "box-shadow 0.2s", "&:hover": { boxShadow: "0 8px 24px rgba(214,51,108,0.12)" } }}>
              {item.tag && item.in_stock !== false && (
                <Chip label={item.tag} size="small" sx={{ position: "absolute", top: 10, left: 10, zIndex: 2, backgroundColor: C.olive, color: "white", fontWeight: 700, fontSize: "0.65rem" }} />
              )}
              {item.in_stock === false && (
                <Chip label="Out of Stock" size="small" color="error" sx={{ position: "absolute", top: 10, left: 10, zIndex: 2, fontWeight: 700 }} />
              )}
              {onToggleWishlist && (
                <IconButton
                  size="small"
                  onClick={() => onToggleWishlist(item)}
                  sx={{ position: "absolute", top: 10, right: 10, zIndex: 2, backgroundColor: "rgba(255,255,255,0.92)", "&:hover": { backgroundColor: "#FFE4EC" } }}
                >
                  {wishlisted ? <Favorite sx={{ color: C.rust, fontSize: 18 }} /> : <FavoriteBorder sx={{ color: C.inkFade, fontSize: 18 }} />}
                </IconButton>
              )}
              <Box sx={{ height: 150, backgroundColor: "#FFF5F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Box sx={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: item.color }} />
              </Box>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="body1" fontWeight={700} noWrap>{item.name}</Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: C.oliveDeep, mb: 1.5 }}>
                  ₹{(item.price * 84).toLocaleString("en-IN")}
                </Typography>
                <Button
                  variant="contained"
                  fullWidth
                  size="small"
                  startIcon={<ShoppingCart sx={{ fontSize: 15 }} />}
                  disabled={item.in_stock === false}
                  onClick={() => onAddToCart({ id: item.id, name: item.name, price: item.price, color: { hex: item.color, name: "Default" }, qty: 1 })}
                >
                  {item.in_stock === false ? "Sold Out" : "Add to Cart"}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}

export function AccessoriesPage({ onAddToCart, onToggleWishlist, isWishlisted }) {
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      <Box sx={{ mb: 4 }}>
        <Chip label="Accessories" sx={{ mb: 1, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
        <Typography variant="h4" fontWeight={800}>Accessories</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Complete the look — for him, for her, and for both of you.
        </Typography>
      </Box>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 4, borderBottom: `1.5px solid ${C.line}` }}
      >
        <Tab label="Men's" />
        <Tab label="Women's" />
        <Tab label="Couple" />
      </Tabs>

      {tab === 0 && <AccessoryGrid items={MENS_ACCESSORIES} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted={isWishlisted} />}
      {tab === 1 && <AccessoryGrid items={WOMENS_ACCESSORIES} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted={isWishlisted} />}
      {tab === 2 && (
        <Grid container spacing={3}>
          {COUPLE_BUNDLES.map((bundle) => (
            <Grid item xs={12} sm={6} md={4} key={bundle.id}>
              <Card elevation={0} sx={{ borderRadius: 3 }}>
                <Box sx={{ height: 150, backgroundColor: "#FFF5F8", display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5 }}>
                  <Box sx={{ width: 50, height: 56, borderRadius: 1.5, backgroundColor: bundle.hisColor.hex }} />
                  <Box sx={{ width: 50, height: 56, borderRadius: 1.5, backgroundColor: bundle.herColor.hex }} />
                </Box>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="body1" fontWeight={700}>{bundle.name}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>{bundle.tagline}</Typography>
                  <Typography variant="h6" fontWeight={800} sx={{ color: C.oliveDeep, mb: 1.5 }}>
                    ₹{(bundle.price * 84).toLocaleString("en-IN")}
                  </Typography>
                  <Button
                    variant="contained"
                    fullWidth
                    size="small"
                    startIcon={<ShoppingCart sx={{ fontSize: 15 }} />}
                    onClick={() => onAddToCart({ id: bundle.id, name: bundle.name, price: bundle.price, color: bundle.hisColor, qty: 1 })}
                  >
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default AccessoriesPage;
