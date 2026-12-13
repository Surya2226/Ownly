import React, { useState } from "react";
import {
  Dialog, DialogContent, Box, Typography, Button, Chip, IconButton,
  ToggleButton, ToggleButtonGroup, Divider, Stack, Tooltip,
} from "@mui/material";
import { Close, ShoppingCart, Favorite, FavoriteBorder, Brush } from "@mui/icons-material";
import { C } from "../theme.js";
import { TshirtSVG } from "./TshirtSVG.jsx";
import { getProductImage } from "../lib/stockImages.js";
import { SIZES } from "../data/products.js";

export function QuickViewModal({ product, colorIdx, onClose, onAddToCart, onCustomize, onToggleWishlist, isWishlisted }) {
  const [size, setSize] = useState("M");
  const [ci, setCi] = useState(colorIdx ?? 0);
  const [imgError, setImgError] = useState(false);
  if (!product) return null;
  const color = product.colors[ci];
  const wishlisted = isWishlisted ? isWishlisted(product.id) : false;

  return (
    <Dialog
      open={!!product}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, overflow: "hidden" } }}
    >
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
          {/* Left — product image */}
          <Box sx={{ backgroundColor: "#F5F5F5", display: "flex", alignItems: "center", justifyContent: "center", p: 0, minHeight: 300, position: "relative", overflow: "hidden" }}>
            {!imgError ? (
              <Box
                component="img"
                src={getProductImage(product)}
                alt={product.name}
                onError={() => setImgError(true)}
                sx={{ width: "100%", height: "100%", minHeight: 300, objectFit: "cover" }}
              />
            ) : (
              <TshirtSVG color={color.hex} className="w-52 h-60" />
            )}
            {product.tag && (
              <Chip label={product.tag} size="small" sx={{ position: "absolute", top: 14, left: 14, backgroundColor: C.olive, color: "white", fontWeight: 700 }} />
            )}
          </Box>

          {/* Right — details */}
          <Box sx={{ p: 4, position: "relative" }}>
            <IconButton onClick={onClose} size="small" sx={{ position: "absolute", top: 12, right: 12 }}>
              <Close fontSize="small" />
            </IconButton>

            <Typography variant="overline" color="text.secondary">{product.style}</Typography>
            <Typography variant="h5" fontWeight={800} sx={{ mt: 0.5, mb: 1, color: C.ink }}>{product.name}</Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Typography variant="h6" fontWeight={800} color="primary">
                ₹{((product.price || 0) * 84).toLocaleString("en-IN")}
              </Typography>
              {onToggleWishlist && (
                <Tooltip title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}>
                  <IconButton size="small" onClick={() => onToggleWishlist(product)} sx={{ "&:hover": { backgroundColor: "#FFE4EC" } }}>
                    {wishlisted ? <Favorite sx={{ color: C.rust }} /> : <FavoriteBorder sx={{ color: C.inkFade }} />}
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Heavyweight 220gsm combed cotton, pre-shrunk, reinforced seams. Printed to order in small batches and shipped within 4 days.
            </Typography>

            <Divider sx={{ mb: 2.5 }} />

            {/* Color */}
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="overline" color="text.secondary" display="block" gutterBottom>
                Color — {color.name}
              </Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                {product.colors.map((c, i) => (
                  <Tooltip key={c.name} title={c.name}>
                    <Box
                      onClick={() => setCi(i)}
                      sx={{
                        width: 30, height: 30, borderRadius: "50%", backgroundColor: c.hex, cursor: "pointer",
                        border: i === ci ? `3px solid ${C.olive}` : `1.5px solid ${C.line}`,
                        transition: "transform 0.15s", "&:hover": { transform: "scale(1.15)" },
                      }}
                    />
                  </Tooltip>
                ))}
              </Box>
            </Box>

            {/* Size */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" color="text.secondary" display="block" gutterBottom>Size</Typography>
              <ToggleButtonGroup value={size} exclusive onChange={(_, v) => v && setSize(v)} size="small">
                {SIZES.map((s) => <ToggleButton key={s} value={s} sx={{ px: 2, fontWeight: 600 }}>{s}</ToggleButton>)}
              </ToggleButtonGroup>
            </Box>

            <Stack spacing={1.5}>
              <Button
                variant="contained"
                fullWidth
                size="large"
                startIcon={<ShoppingCart />}
                onClick={() => { onAddToCart({ ...product, color, size }); onClose(); }}
                disabled={product.in_stock === false}
              >
                {product.in_stock === false ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Brush />}
                onClick={() => { onCustomize(product, ci); onClose(); }}
                disabled={product.in_stock === false}
              >
                Customize This Shirt
              </Button>
            </Stack>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default QuickViewModal;
