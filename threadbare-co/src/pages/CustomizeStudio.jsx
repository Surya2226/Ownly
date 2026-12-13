import React, { useRef, useState, useCallback } from "react";
import {
  Box, Button, Typography, Chip, Slider, ToggleButton, ToggleButtonGroup,
  TextField, Select, MenuItem, FormControl, InputLabel, Paper, Grid,
  IconButton, Tooltip, Divider, Stack, Tabs, Tab, Badge, Dialog,
  DialogTitle, DialogContent, DialogActions, Alert,
} from "@mui/material";
import {
  TextFields, Upload, RotateRight, Delete, Visibility, FlipToBack,
  FlipToFront, Save, ShoppingCart, Palette, FormatColorFill,
  ZoomIn, ContentCopy, Undo,
} from "@mui/icons-material";
import { C } from "../theme.js";
import { TshirtSVG } from "../components/TshirtSVG.jsx";
import { MENS_COLORS, SIZES } from "../data/products.js";

const FONT_OPTIONS = [
  "Space Grotesk", "Inter", "JetBrains Mono", "Georgia, serif",
  "Arial", "Verdana", "Trebuchet MS",
];

const SHIRT_COLORS = [
  { name: "Black", hex: "#0A0A0A" },
  { name: "White", hex: "#FAFAFA" },
  { name: "Blush", hex: "#FFB6C1" },
  { name: "Deep Pink", hex: "#D6336C" },
  { name: "Olive", hex: "#5C6B47" },
  { name: "Navy", hex: "#1B3A6B" },
  { name: "Rust", hex: "#9C5F3C" },
  { name: "Stone", hex: "#A8A296" },
  { name: "Cream", hex: "#EFEAE0" },
  { name: "Lavender", hex: "#C4B5E0" },
];

let nextId = 1;

function DesignCanvas({ view, shirtColor, elements, selectedId, setSelectedId, setElements }) {
  const canvasRef = useRef(null);
  const dragState = useRef(null);

  const onPointerDownEl = (e, id, mode) => {
    e.stopPropagation();
    setSelectedId(id);
    const el = elements.find((x) => x.id === id);
    dragState.current = { mode, id, startX: e.clientX, startY: e.clientY, orig: { ...el } };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const onPointerMove = useCallback((e) => {
    const ds = dragState.current;
    if (!ds) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (ds.mode === "move")
      setElements((els) => els.map((el) => el.id === ds.id ? { ...el, x: ds.orig.x + dx, y: ds.orig.y + dy } : el));
    else if (ds.mode === "resize")
      setElements((els) => els.map((el) => el.id === ds.id ? { ...el, w: Math.max(40, ds.orig.w + dx), h: Math.max(40, ds.orig.h + dy) } : el));
    else if (ds.mode === "rotate")
      setElements((els) => els.map((el) => el.id === ds.id ? { ...el, rot: ds.orig.rot + dx * 0.8 } : el));
  }, [setElements]);

  const onPointerUp = useCallback(() => {
    dragState.current = null;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  const viewElements = elements.filter((e) => e.view === view);

  return (
    <Paper
      ref={canvasRef}
      elevation={0}
      onPointerDown={() => setSelectedId(null)}
      sx={{
        position: "relative",
        width: "100%",
        height: 480,
        backgroundColor: "#FFF5F8",
        border: `2px solid ${C.line}`,
        borderRadius: 3,
        overflow: "hidden",
        userSelect: "none",
        touchAction: "none",
        cursor: "crosshair",
      }}
    >
      {/* T-shirt SVG */}
      <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        <TshirtSVG color={shirtColor} view={view} className="w-72 h-80" />
      </Box>

      {/* Print zone guide */}
      <Box sx={{
        position: "absolute",
        left: "50%",
        top: view === "front" ? "22%" : "20%",
        transform: "translateX(-50%)",
        width: 140,
        height: 165,
        border: `1.5px dashed ${C.line}`,
        borderRadius: 1,
        pointerEvents: "none",
        opacity: 0.6,
      }} />
      <Typography variant="caption" sx={{
        position: "absolute",
        left: "50%",
        top: view === "front" ? "calc(22% - 20px)" : "calc(20% - 20px)",
        transform: "translateX(-50%)",
        color: C.inkFade,
        whiteSpace: "nowrap",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: "0.6rem",
        textTransform: "uppercase",
        letterSpacing: 1,
      }}>Print area</Typography>

      {/* Design Elements */}
      {viewElements.map((el) => (
        <Box
          key={el.id}
          onPointerDown={(e) => onPointerDownEl(e, el.id, "move")}
          sx={{
            position: "absolute",
            left: el.x,
            top: el.y,
            width: el.w,
            height: el.h,
            transform: `rotate(${el.rot}deg)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "move",
            outline: selectedId === el.id ? `2px dashed ${C.olive}` : "none",
            outlineOffset: 2,
            borderRadius: 1,
          }}
        >
          {el.type === "text" ? (
            <span style={{
              fontFamily: el.font,
              fontSize: el.size,
              color: el.color,
              fontWeight: el.bold ? 700 : 400,
              fontStyle: el.italic ? "italic" : "normal",
              whiteSpace: "nowrap",
              textShadow: el.shadow ? "1px 1px 3px rgba(0,0,0,0.3)" : "none",
            }}>{el.text}</span>
          ) : (
            <img src={el.src} alt="" style={{ width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }} />
          )}

          {selectedId === el.id && (
            <>
              {/* Resize handle */}
              <Box
                onPointerDown={(e) => onPointerDownEl(e, el.id, "resize")}
                sx={{
                  position: "absolute", right: -6, bottom: -6, width: 14, height: 14,
                  backgroundColor: C.olive, borderRadius: "50%", cursor: "se-resize", zIndex: 2,
                  border: "2px solid white",
                }}
              />
              {/* Rotate handle */}
              <Box
                onPointerDown={(e) => onPointerDownEl(e, el.id, "rotate")}
                sx={{
                  position: "absolute", top: -6, right: -6, width: 14, height: 14,
                  backgroundColor: C.rust, borderRadius: "50%", cursor: "grab", zIndex: 2,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: "2px solid white",
                }}
              >
                <RotateRight sx={{ fontSize: 8, color: "white" }} />
              </Box>
            </>
          )}
        </Box>
      ))}

      {/* View label badge */}
      <Box sx={{
        position: "absolute", top: 12, left: 12,
        backgroundColor: view === "front" ? C.olive : C.oliveDeep,
        color: "white", px: 1.5, py: 0.4, borderRadius: 10,
      }}>
        <Typography variant="caption" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1, fontSize: "0.6rem" }}>
          {view} view
        </Typography>
      </Box>
    </Paper>
  );
}

function PreviewDialog({ open, onClose, shirtColor, frontElements, backElements }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ fontWeight: 700, borderBottom: `1px solid ${C.line}` }}>
        Design Preview — Full View
      </DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        <Grid container spacing={4} justifyContent="center">
          {[{ v: "front", els: frontElements }, { v: "back", els: backElements }].map(({ v, els }) => (
            <Grid item xs={12} sm={6} key={v}>
              <Typography variant="overline" sx={{ display: "block", textAlign: "center", mb: 1, color: C.inkFade }}>
                {v} view
              </Typography>
              <Box sx={{ position: "relative", height: 300, backgroundColor: "#FFF5F8", borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${C.line}` }}>
                <TshirtSVG color={shirtColor} view={v} className="w-48 h-56" />
                {els.map((el) => (
                  <Box key={el.id} sx={{ position: "absolute", left: el.x * 0.62, top: el.y * 0.62, width: el.w * 0.62, height: el.h * 0.62, transform: `rotate(${el.rot}deg)`, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                    {el.type === "text"
                      ? <span style={{ fontFamily: el.font, fontSize: el.size * 0.62, color: el.color, fontWeight: el.bold ? 700 : 400, whiteSpace: "nowrap" }}>{el.text}</span>
                      : <img src={el.src} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />}
                  </Box>
                ))}
              </Box>
            </Grid>
          ))}
        </Grid>
        <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>
          Images uploaded to the <strong>back view</strong> are placed on the back of the shirt. Front view images go on the front.
        </Alert>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined">Close Preview</Button>
      </DialogActions>
    </Dialog>
  );
}

export function CustomizeStudio({ initialProduct, onAddToCart, onSaveDraft, requireLogin }) {
  const [shirtColor, setShirtColor] = useState(initialProduct?.colors?.[0]?.hex || SHIRT_COLORS[0].hex);
  const [size, setSize] = useState("M");
  const [view, setView] = useState("front");
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [qty, setQty] = useState(1);

  // Text tool state
  const [textInput, setTextInput] = useState("Your text");
  const [textColor, setTextColor] = useState("#0A0A0A");
  const [textFont, setTextFont] = useState(FONT_OPTIONS[0]);
  const [textSize, setTextSize] = useState(24);
  const [textBold, setTextBold] = useState(false);
  const [textItalic, setTextItalic] = useState(false);
  const [textShadow, setTextShadow] = useState(false);

  // Tool panel tab
  const [toolTab, setToolTab] = useState(0);

  const frontImageRef = useRef(null);
  const backImageRef = useRef(null);

  const selectedEl = elements.find((e) => e.id === selectedId);
  const frontElements = elements.filter((e) => e.view === "front");
  const backElements = elements.filter((e) => e.view === "back");

  const addText = () => {
    if (!textInput.trim()) return;
    const id = nextId++;
    setElements((els) => [...els, {
      id, type: "text", view,
      text: textInput, font: textFont, size: textSize, color: textColor,
      bold: textBold, italic: textItalic, shadow: textShadow,
      x: 130, y: 160, w: 180, h: 50, rot: 0,
    }]);
    setSelectedId(id);
  };

  const handleImageUpload = (e, targetView) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const id = nextId++;
      setElements((els) => [...els, {
        id, type: "image", view: targetView,
        src: ev.target.result,
        x: 110, y: 130, w: 180, h: 180, rot: 0,
      }]);
      setSelectedId(id);
      setView(targetView);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setElements((els) => els.filter((e) => e.id !== selectedId));
    setSelectedId(null);
  };

  const duplicateSelected = () => {
    if (!selectedEl) return;
    const id = nextId++;
    setElements((els) => [...els, { ...selectedEl, id, x: selectedEl.x + 15, y: selectedEl.y + 15 }]);
    setSelectedId(id);
  };

  const updateSelected = (key, val) => {
    setElements((els) => els.map((el) => el.id === selectedId ? { ...el, [key]: val } : el));
  };

  const handleAddToCart = () => {
    requireLogin(() => {
      onAddToCart({
        name: initialProduct?.name || "Custom T-Shirt",
        color: shirtColor,
        size,
        qty,
        price: 29,
        isCustom: true,
        frontElements,
        backElements,
      });
    });
  };

  const handleSave = () => {
    requireLogin(() => {
      onSaveDraft({ color: shirtColor, size, frontElements, backElements });
    });
  };

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Chip label="Design Studio" size="small" sx={{ mb: 1, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
        <Typography variant="h4" fontWeight={700} color={C.ink}>
          Customize Your T-Shirt
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Upload images to front or back · Add text · Move, resize and rotate elements
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Canvas Area */}
        <Grid item xs={12} lg={7}>
          {/* View toggle */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <ToggleButtonGroup value={view} exclusive onChange={(_, v) => v && setView(v)} size="small">
              <ToggleButton value="front" sx={{ px: 3, fontWeight: 600 }}>
                <FlipToFront sx={{ mr: 1, fontSize: 16 }} /> Front
                {frontElements.length > 0 && <Badge badgeContent={frontElements.length} color="primary" sx={{ ml: 1 }} />}
              </ToggleButton>
              <ToggleButton value="back" sx={{ px: 3, fontWeight: 600 }}>
                <FlipToBack sx={{ mr: 1, fontSize: 16 }} /> Back
                {backElements.length > 0 && <Badge badgeContent={backElements.length} color="primary" sx={{ ml: 1 }} />}
              </ToggleButton>
            </ToggleButtonGroup>

            <Box sx={{ ml: "auto", display: "flex", gap: 1 }}>
              <Tooltip title="Preview both sides">
                <Button variant="outlined" size="small" startIcon={<Visibility />} onClick={() => setShowPreview(true)}>
                  Preview
                </Button>
              </Tooltip>
            </Box>
          </Box>

          <DesignCanvas
            view={view}
            shirtColor={shirtColor}
            elements={elements}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            setElements={setElements}
          />

          {/* Selected element toolbar */}
          {selectedEl && (
            <Paper elevation={0} sx={{ mt: 2, p: 1.5, display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap", backgroundColor: "#FFF5F8", border: `1px solid ${C.line}`, borderRadius: 2 }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mr: 1 }}>
                Selected: {selectedEl.type === "text" ? `"${selectedEl.text.slice(0, 15)}"` : "Image"}
              </Typography>
              <Tooltip title="Duplicate">
                <IconButton size="small" onClick={duplicateSelected}><ContentCopy fontSize="small" /></IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton size="small" onClick={deleteSelected} sx={{ color: C.rust }}><Delete fontSize="small" /></IconButton>
              </Tooltip>
              {selectedEl.type === "text" && (
                <>
                  <Divider orientation="vertical" flexItem />
                  <Tooltip title="Bold">
                    <ToggleButton value="bold" selected={selectedEl.bold} onChange={() => updateSelected("bold", !selectedEl.bold)} size="small" sx={{ px: 1 }}>
                      <Typography fontWeight={700} fontSize="0.75rem">B</Typography>
                    </ToggleButton>
                  </Tooltip>
                  <Tooltip title="Italic">
                    <ToggleButton value="italic" selected={selectedEl.italic} onChange={() => updateSelected("italic", !selectedEl.italic)} size="small" sx={{ px: 1 }}>
                      <Typography fontStyle="italic" fontSize="0.75rem">I</Typography>
                    </ToggleButton>
                  </Tooltip>
                  <input type="color" value={selectedEl.color} onChange={(e) => updateSelected("color", e.target.value)}
                    style={{ width: 28, height: 28, border: "none", cursor: "pointer", borderRadius: 4 }} title="Text color" />
                  <Slider
                    value={selectedEl.size}
                    onChange={(_, v) => updateSelected("size", v)}
                    min={10} max={72} step={1}
                    sx={{ width: 100, color: C.olive }}
                    valueLabelDisplay="auto"
                  />
                </>
              )}
            </Paper>
          )}

          {/* Upload buttons */}
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <input ref={frontImageRef} type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, "front")} />
            <input ref={backImageRef} type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, "back")} />
            <Button
              variant="outlined"
              startIcon={<Upload />}
              onClick={() => frontImageRef.current?.click()}
              fullWidth
              sx={{ borderStyle: "dashed" }}
            >
              Upload to Front
            </Button>
            <Button
              variant="outlined"
              startIcon={<Upload />}
              onClick={() => backImageRef.current?.click()}
              fullWidth
              sx={{ borderStyle: "dashed", borderColor: C.oliveDeep, color: C.oliveDeep }}
            >
              Upload to Back
            </Button>
          </Stack>
        </Grid>

        {/* Tools Panel */}
        <Grid item xs={12} lg={5}>
          <Paper elevation={0} sx={{ borderRadius: 3, border: `1.5px solid ${C.line}`, overflow: "hidden" }}>
            <Tabs value={toolTab} onChange={(_, v) => setToolTab(v)} variant="fullWidth">
              <Tab label="Add Text" icon={<TextFields sx={{ fontSize: 16 }} />} iconPosition="start" />
              <Tab label="T-Shirt" icon={<Palette sx={{ fontSize: 16 }} />} iconPosition="start" />
              <Tab label="Order" icon={<ShoppingCart sx={{ fontSize: 16 }} />} iconPosition="start" />
            </Tabs>

            <Box sx={{ p: 3 }}>
              {/* TEXT TAB */}
              {toolTab === 0 && (
                <Stack spacing={2.5}>
                  <TextField
                    label="Text content"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    fullWidth
                    multiline
                    rows={2}
                  />

                  <FormControl fullWidth size="small">
                    <InputLabel>Font</InputLabel>
                    <Select value={textFont} onChange={(e) => setTextFont(e.target.value)} label="Font">
                      {FONT_OPTIONS.map((f) => (
                        <MenuItem key={f} value={f} style={{ fontFamily: f }}>{f.split(",")[0]}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Box>
                    <Typography variant="caption" color="text.secondary" gutterBottom>Font Size: {textSize}px</Typography>
                    <Slider value={textSize} onChange={(_, v) => setTextSize(v)} min={10} max={72} sx={{ color: C.olive }} />
                  </Box>

                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Color</Typography>
                      <Box sx={{ mt: 0.5 }}>
                        <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)}
                          style={{ width: 40, height: 36, border: `1px solid ${C.line}`, cursor: "pointer", borderRadius: 6, padding: 2 }} />
                      </Box>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ mt: 2.5 }}>
                      <ToggleButton value="bold" selected={textBold} onChange={() => setTextBold((b) => !b)} size="small">
                        <Typography fontWeight={700}>B</Typography>
                      </ToggleButton>
                      <ToggleButton value="italic" selected={textItalic} onChange={() => setTextItalic((b) => !b)} size="small">
                        <Typography fontStyle="italic">I</Typography>
                      </ToggleButton>
                    </Stack>
                  </Box>

                  <Button variant="contained" fullWidth startIcon={<TextFields />} onClick={addText} size="large">
                    Add Text to {view === "front" ? "Front" : "Back"}
                  </Button>
                </Stack>
              )}

              {/* SHIRT TAB */}
              {toolTab === 1 && (
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Shirt Color</Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                      {SHIRT_COLORS.map((c) => (
                        <Tooltip key={c.hex} title={c.name}>
                          <Box
                            onClick={() => setShirtColor(c.hex)}
                            sx={{
                              width: 36, height: 36,
                              borderRadius: "50%",
                              backgroundColor: c.hex,
                              cursor: "pointer",
                              border: shirtColor === c.hex ? `3px solid ${C.olive}` : `2px solid ${C.line}`,
                              outline: shirtColor === c.hex ? `2px solid white` : "none",
                              outlineOffset: -4,
                              transition: "all 0.15s",
                              "&:hover": { transform: "scale(1.15)" },
                            }}
                          />
                        </Tooltip>
                      ))}
                    </Box>
                    {/* Custom color */}
                    <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 1.5 }}>
                      <input type="color" value={shirtColor} onChange={(e) => setShirtColor(e.target.value)}
                        style={{ width: 36, height: 36, border: `1px solid ${C.line}`, cursor: "pointer", borderRadius: 6 }} />
                      <Typography variant="caption" color="text.secondary">Custom color</Typography>
                    </Box>
                  </Box>

                  <Divider />

                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Design Elements</Typography>
                    {elements.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">No elements added yet. Upload an image or add text.</Typography>
                    ) : (
                      <Stack spacing={1}>
                        {elements.map((el) => (
                          <Box key={el.id} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, backgroundColor: selectedId === el.id ? "#FFE4EC" : "#FFF5F8", borderRadius: 2, cursor: "pointer", border: `1px solid ${selectedId === el.id ? C.olive : C.line}` }}
                            onClick={() => { setSelectedId(el.id); setView(el.view); }}>
                            <Box sx={{ width: 32, height: 32, backgroundColor: C.creamDeep, borderRadius: 1, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              {el.type === "text" ? <TextFields sx={{ fontSize: 14, color: C.oliveDeep }} /> : <Upload sx={{ fontSize: 14, color: C.oliveDeep }} />}
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography variant="caption" fontWeight={600} noWrap display="block">
                                {el.type === "text" ? `"${el.text}"` : "Image"}
                              </Typography>
                              <Chip label={el.view} size="small" sx={{ height: 16, fontSize: "0.6rem", backgroundColor: el.view === "front" ? "#FFE4EC" : "#E8F4FD", color: el.view === "front" ? C.oliveDeep : "#1565C0" }} />
                            </Box>
                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); setElements((els) => els.filter((x) => x.id !== el.id)); if (selectedId === el.id) setSelectedId(null); }}>
                              <Delete fontSize="small" sx={{ color: C.rust }} />
                            </IconButton>
                          </Box>
                        ))}
                      </Stack>
                    )}
                  </Box>
                </Stack>
              )}

              {/* ORDER TAB */}
              {toolTab === 2 && (
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Size</Typography>
                    <ToggleButtonGroup value={size} exclusive onChange={(_, v) => v && setSize(v)} sx={{ flexWrap: "wrap", gap: 1 }}>
                      {SIZES.map((s) => (
                        <ToggleButton key={s} value={s} sx={{ px: 2, py: 0.8, fontWeight: 600, minWidth: 52 }}>{s}</ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Quantity</Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <IconButton onClick={() => setQty((q) => Math.max(1, q - 1))} sx={{ backgroundColor: C.line, borderRadius: 1 }}>
                        <Typography fontWeight={700}>−</Typography>
                      </IconButton>
                      <Typography variant="h6" fontWeight={700} sx={{ minWidth: 32, textAlign: "center" }}>{qty}</Typography>
                      <IconButton onClick={() => setQty((q) => q + 1)} sx={{ backgroundColor: C.line, borderRadius: 1 }}>
                        <Typography fontWeight={700}>+</Typography>
                      </IconButton>
                    </Box>
                  </Box>

                  <Divider />

                  {/* Price summary */}
                  <Box sx={{ backgroundColor: "#FFF5F8", p: 2, borderRadius: 2, border: `1px solid ${C.line}` }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">Base price</Typography>
                      <Typography variant="body2">₹{(29 * 84).toLocaleString("en-IN")}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">Qty × {qty}</Typography>
                      <Typography variant="body2">₹{(29 * 84 * qty).toLocaleString("en-IN")}</Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="subtitle1" fontWeight={700}>Total</Typography>
                      <Typography variant="subtitle1" fontWeight={700} color="primary">₹{(29 * 84 * qty).toLocaleString("en-IN")}</Typography>
                    </Box>
                  </Box>

                  <Alert severity="info" sx={{ borderRadius: 2, fontSize: "0.78rem" }}>
                    Front & back print included. Ships in 4 business days.
                  </Alert>

                  <Button variant="contained" fullWidth size="large" startIcon={<ShoppingCart />} onClick={handleAddToCart}>
                    Add to Cart — ₹{(29 * 84 * qty).toLocaleString("en-IN")}
                  </Button>

                  <Button variant="outlined" fullWidth startIcon={<Save />} onClick={handleSave}>
                    Save Design Draft
                  </Button>
                </Stack>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Preview Dialog */}
      <PreviewDialog
        open={showPreview}
        onClose={() => setShowPreview(false)}
        shirtColor={shirtColor}
        frontElements={frontElements}
        backElements={backElements}
      />
    </Box>
  );
}

export default CustomizeStudio;
