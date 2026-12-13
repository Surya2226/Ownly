import React, { useState } from "react";
import {
  Card, CardContent, Box, Typography, IconButton, Button, Chip, Tooltip, Stack,
} from "@mui/material";
import { Favorite, FavoriteBorder, ShoppingCart, Visibility } from "@mui/icons-material";
import { C } from "../theme.js";
import { TshirtSVG } from "./TshirtSVG.jsx";
import { getProductImage } from "../lib/stockImages.js";

export function ProductCard({ product, onQuickView, onAddToCart, onCustomize, onToggleWishlist, isWishlisted }) {
  const [colorIdx, setColorIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const color = product.colors[colorIdx];
  const wishlisted = isWishlisted ? isWishlisted(product.id) : false;

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        position: "relative",
        transition: "all 0.25s ease",
        "&:hover": { transform: "translateY(-4px)", boxShadow: "0 12px 32px rgba(214,51,108,0.14)" },
        opacity: product.in_stock === false ? 0.65 : 1,
      }}
    >
      {/* Tag badge */}
      {product.tag && (
        <Chip
          label={product.tag}
          size="small"
          sx={{ position: "absolute", top: 10, left: 10, zIndex: 2, backgroundColor: C.olive, color: "white", fontWeight: 700, fontSize: "0.65rem" }}
        />
      )}

      {/* Out of Stock overlay */}
      {product.in_stock === false && (
        <Chip
          label="Out of Stock"
          size="small"
          color="error"
          sx={{ position: "absolute", top: 10, left: 10, zIndex: 2, fontWeight: 700 }}
        />
      )}

      {/* Wishlist button */}
      {onToggleWishlist && (
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
          sx={{
            position: "absolute", top: 10, right: 10, zIndex: 2,
            backgroundColor: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(4px)",
            "&:hover": { backgroundColor: "#FFE4EC" },
            width: 34, height: 34,
          }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          {wishlisted
            ? <Favorite sx={{ color: C.rust, fontSize: 18 }} />
            : <FavoriteBorder sx={{ color: C.inkFade, fontSize: 18 }} />}
        </IconButton>
      )}

      {/* Image area */}
      <Box
        sx={{ position: "relative", height: 200, backgroundColor: "#F5F5F5", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden" }}
        onClick={() => onQuickView(product, colorIdx)}
      >
        {!imgError ? (
          <Box
            component="img"
            src={getProductImage(product)}
            alt={product.name}
            onError={() => setImgError(true)}
            sx={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s", "&:hover": { transform: "scale(1.05)" } }}
          />
        ) : (
          <TshirtSVG
            color={color.hex}
            style={product.style === "V-Neck" ? "vneck" : "crew"}
            className="w-36 h-40 transition-transform duration-500 group-hover:scale-105"
            sx={{ transition: "transform 0.4s" }}
          />
        )}
        {/* Quick view overlay */}
        <Box
          sx={{
            position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center", pb: 2,
            background: "linear-gradient(to top, rgba(10,10,10,0.18) 0%, transparent 60%)",
            opacity: 0,
            transition: "opacity 0.2s",
            "&:hover": { opacity: 1 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, backgroundColor: "rgba(10,10,10,0.75)", color: "white", px: 2, py: 0.8, borderRadius: 10 }}>
            <Visibility sx={{ fontSize: 14 }} />
            <Typography variant="caption" fontWeight={700}>Quick View</Typography>
          </Box>
        </Box>
      </Box>

      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
          <Typography variant="body1" fontWeight={700} sx={{ color: C.ink }}>{product.name}</Typography>
          <Typography variant="body2" fontWeight={800} sx={{ color: C.oliveDeep, ml: 1, whiteSpace: "nowrap" }}>
            ₹{((product.price || 0) * 84).toLocaleString("en-IN")}
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary">{product.style}</Typography>

        {/* Color swatches */}
        <Box sx={{ display: "flex", gap: 0.8, mt: 1.5, mb: 2 }}>
          {product.colors.map((c, i) => (
            <Tooltip key={c.name} title={c.name}>
              <Box
                onClick={() => setColorIdx(i)}
                sx={{
                  width: 20, height: 20, borderRadius: "50%", cursor: "pointer",
                  backgroundColor: c.hex,
                  border: i === colorIdx ? `2.5px solid ${C.olive}` : `1.5px solid ${C.line}`,
                  transition: "transform 0.15s",
                  "&:hover": { transform: "scale(1.2)" },
                }}
              />
            </Tooltip>
          ))}
        </Box>

        <Stack spacing={1}>
          <Button
            variant="contained"
            fullWidth
            size="small"
            startIcon={<ShoppingCart sx={{ fontSize: 15 }} />}
            onClick={() => onAddToCart({ ...product, color })}
            disabled={product.in_stock === false}
            sx={{ py: 1 }}
          >
            {product.in_stock === false ? "Out of Stock" : "Add to Cart"}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            size="small"
            onClick={() => onCustomize(product, colorIdx)}
            disabled={product.in_stock === false}
            sx={{ py: 1 }}
          >
            Customize
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default ProductCard;
