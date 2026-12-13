import React, { useState, useMemo } from "react";
import {
  Box, Grid, Typography, Chip, TextField, InputAdornment, Slider,
  Select, MenuItem, FormControl, InputLabel, Button, Stack, Paper,
  ToggleButton, ToggleButtonGroup, Collapse,
} from "@mui/material";
import { Search, FilterList, RestartAlt } from "@mui/icons-material";
import { C } from "../theme.js";
import { ProductCard } from "../components/ProductCard.jsx";
import { QuickViewModal } from "../components/QuickViewModal.jsx";
import { MENS_PRODUCTS, MENS_COLORS, STYLES } from "../data/products.js";

export function MensPage({ onAddToCart, onCustomize, onToggleWishlist, isWishlisted }) {
  const [search, setSearch] = useState("");
  const [styleFilter, setStyleFilter] = useState("All");
  const [colorFilter, setColorFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState("default");
  const [showFilters, setShowFilters] = useState(true);
  const [quickView, setQuickView] = useState(null);

  const filtered = useMemo(() => {
    let list = MENS_PRODUCTS.filter((p) => {
      if (styleFilter !== "All" && p.style !== styleFilter) return false;
      if (colorFilter !== "All" && !p.colors.some((c) => c.name === colorFilter)) return false;
      if (p.price * 84 > maxPrice) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.style.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    if (sortBy === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [search, styleFilter, colorFilter, maxPrice, sortBy]);

  const resetFilters = () => { setSearch(""); setStyleFilter("All"); setColorFilter("All"); setMaxPrice(3000); setSortBy("default"); };

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Chip label="Men's Collection" sx={{ mb: 1, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 2 }}>
          <Typography variant="h4" fontWeight={800}>Men's T-Shirts</Typography>
          <Typography variant="body2" color="text.secondary">{filtered.length} of {MENS_PRODUCTS.length} products</Typography>
        </Box>
      </Box>

      {/* Search + controls bar */}
      <Paper elevation={0} sx={{ borderRadius: 3, p: 2.5, mb: 3, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <TextField
          placeholder="Search by name, style…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: C.inkFade, fontSize: 18 }} /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Sort by</InputLabel>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} label="Sort by">
            <MenuItem value="default">Default</MenuItem>
            <MenuItem value="price_asc">Price: Low → High</MenuItem>
            <MenuItem value="price_desc">Price: High → Low</MenuItem>
            <MenuItem value="name">Name A–Z</MenuItem>
          </Select>
        </FormControl>
        <Button
          startIcon={<FilterList />}
          variant={showFilters ? "contained" : "outlined"}
          onClick={() => setShowFilters((s) => !s)}
          size="small"
        >
          Filters
        </Button>
        <Button startIcon={<RestartAlt />} variant="text" onClick={resetFilters} size="small" sx={{ color: C.inkFade }}>
          Reset
        </Button>
      </Paper>

      {/* Filters panel */}
      <Collapse in={showFilters}>
        <Paper elevation={0} sx={{ borderRadius: 3, p: 3, mb: 3, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "flex-start" }}>
          <Box>
            <Typography variant="overline" color="text.secondary" display="block" gutterBottom>Style</Typography>
            <ToggleButtonGroup value={styleFilter} exclusive onChange={(_, v) => v && setStyleFilter(v)} size="small">
              <ToggleButton value="All">All</ToggleButton>
              {STYLES.map((s) => <ToggleButton key={s} value={s}>{s}</ToggleButton>)}
            </ToggleButtonGroup>
          </Box>

          <Box>
            <Typography variant="overline" color="text.secondary" display="block" gutterBottom>Color</Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
              <Box
                onClick={() => setColorFilter("All")}
                sx={{ px: 1.5, py: 0.5, borderRadius: 2, border: `1.5px solid ${colorFilter === "All" ? C.olive : C.line}`, cursor: "pointer", fontSize: "0.75rem", fontWeight: 600 }}
              >
                All
              </Box>
              {MENS_COLORS.map((c) => (
                <Box
                  key={c.name}
                  onClick={() => setColorFilter(c.name)}
                  title={c.name}
                  sx={{
                    width: 28, height: 28, borderRadius: "50%", backgroundColor: c.hex, cursor: "pointer",
                    border: colorFilter === c.name ? `3px solid ${C.olive}` : `1.5px solid ${C.line}`,
                    transition: "transform 0.15s", "&:hover": { transform: "scale(1.15)" },
                  }}
                />
              ))}
            </Box>
          </Box>

          <Box sx={{ minWidth: 220 }}>
            <Typography variant="overline" color="text.secondary" display="block" gutterBottom>
              Max Price: ₹{maxPrice.toLocaleString("en-IN")}
            </Typography>
            <Slider
              value={maxPrice}
              onChange={(_, v) => setMaxPrice(v)}
              min={1500} max={3000} step={100}
              sx={{ color: C.olive, mt: 1 }}
              valueLabelDisplay="auto"
              valueLabelFormat={(v) => `₹${v}`}
            />
          </Box>
        </Paper>
      </Collapse>

      {/* Products grid */}
      {filtered.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 10 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>No products match your filters</Typography>
          <Button variant="outlined" onClick={resetFilters} startIcon={<RestartAlt />}>Reset Filters</Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((p, i) => (
            <Grid item xs={12} sm={6} lg={3} key={p.id}>
              <ProductCard
                product={p}
                onQuickView={(prod, ci) => setQuickView({ prod, ci })}
                onAddToCart={onAddToCart}
                onCustomize={onCustomize}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={isWishlisted}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <QuickViewModal
        product={quickView?.prod}
        colorIdx={quickView?.ci || 0}
        onClose={() => setQuickView(null)}
        onAddToCart={onAddToCart}
        onCustomize={onCustomize}
        onToggleWishlist={onToggleWishlist}
        isWishlisted={isWishlisted}
      />
    </Box>
  );
}

export default MensPage;
