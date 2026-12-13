import React from "react";
import {
  Box, Grid, Card, CardContent, Typography, Button, IconButton,
  Chip, Stack,
} from "@mui/material";
import { Favorite, FavoriteBorder, ShoppingCart, ArrowBack } from "@mui/icons-material";
import { C } from "../theme.js";
import { TshirtSVG } from "../components/TshirtSVG.jsx";

export function WishlistPage({ wishlist, onRemove, onAddToCart, setPage }) {
  if (wishlist.length === 0) {
    return (
      <Box sx={{ maxWidth: 600, mx: "auto", textAlign: "center", py: 16, px: 3 }}>
        <FavoriteBorder sx={{ fontSize: 64, color: C.line, mb: 2 }} />
        <Typography variant="h4" fontWeight={700} gutterBottom>Your wishlist is empty</Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Tap the ♡ on any product to save it here.
        </Typography>
        <Stack direction="row" spacing={2} justifyContent="center">
          <Button variant="contained" onClick={() => setPage("mens")}>Shop Men's</Button>
          <Button variant="outlined" onClick={() => setPage("womens")}>Shop Women's</Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
        <IconButton onClick={() => setPage("home")} sx={{ backgroundColor: "#FFE4EC" }}>
          <ArrowBack sx={{ color: C.oliveDeep }} />
        </IconButton>
        <Box>
          <Chip label={`${wishlist.length} saved item${wishlist.length !== 1 ? "s" : ""}`} sx={{ mb: 0.5, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
          <Typography variant="h4" fontWeight={800}>My Wishlist</Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {wishlist.map((item) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
            <Card elevation={0} sx={{ borderRadius: 3, position: "relative", transition: "box-shadow 0.2s", "&:hover": { boxShadow: "0 8px 28px rgba(214,51,108,0.14)" } }}>
              {/* Remove from wishlist */}
              <IconButton
                onClick={() => onRemove(item)}
                sx={{ position: "absolute", top: 10, right: 10, zIndex: 2, backgroundColor: "rgba(255,255,255,0.9)", "&:hover": { backgroundColor: "#FFE4EC" } }}
                size="small"
              >
                <Favorite sx={{ color: C.rust, fontSize: 18 }} />
              </IconButton>

              {item.tag && (
                <Chip label={item.tag} size="small" sx={{ position: "absolute", top: 10, left: 10, zIndex: 2, backgroundColor: C.olive, color: "white", fontWeight: 700, fontSize: "0.65rem" }} />
              )}

              <Box sx={{ height: 180, backgroundColor: "#FFF5F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {item.colors ? (
                  <TshirtSVG color={item.color?.hex || item.colors?.[0]?.hex || "#E0E0E0"} className="w-32 h-36" />
                ) : (
                  <Box sx={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: item.color?.hex || item.color || "#E0E0E0" }} />
                )}
              </Box>

              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="body1" fontWeight={700} noWrap>{item.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{item.style || item.category}</Typography>
                <Typography variant="h6" fontWeight={800} sx={{ color: C.oliveDeep, mb: 2 }}>
                  ₹{((item.price || 0) * 84).toLocaleString("en-IN")}
                </Typography>
                <Stack spacing={1}>
                  <Button
                    variant="contained"
                    fullWidth
                    size="small"
                    startIcon={<ShoppingCart sx={{ fontSize: 15 }} />}
                    onClick={() => onAddToCart({ ...item, color: item.color || item.colors?.[0], qty: 1 })}
                    disabled={item.in_stock === false}
                  >
                    {item.in_stock === false ? "Out of Stock" : "Add to Cart"}
                  </Button>
                  <Button variant="outlined" fullWidth size="small" onClick={() => onRemove(item)}>
                    Remove
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default WishlistPage;
