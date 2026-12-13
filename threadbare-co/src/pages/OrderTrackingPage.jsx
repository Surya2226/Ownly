import React, { useState } from "react";
import {
  Box, Card, CardContent, Typography, TextField, Button, Stepper,
  Step, StepLabel, StepContent, Chip, Stack, Alert, Divider, Paper,
} from "@mui/material";
import {
  Search, CheckCircle, LocalShipping, Inventory, HourglassEmpty,
  CelebrationOutlined, LocationOn,
} from "@mui/icons-material";
import { C } from "../theme.js";
import { trackOrder } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const MOCK_TRACK = {
  id: "DEMO1234",
  items_summary: "Fieldwork Tee × 1, Bloom Crop × 1",
  status: "shipped",
  total: 3528,
  created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  delivery_name: "Priya Sharma",
  delivery_address: "123 MG Road, Bengaluru, KA 560001",
  estimated_delivery: new Date(Date.now() + 2 * 86400000).toLocaleDateString("en-IN"),
  tracking_id: "DTDC1234567890",
};

const STEPS = [
  { label: "Order Placed", desc: "Your order has been received and payment confirmed.", icon: <HourglassEmpty />, status: "confirmed" },
  { label: "Processing", desc: "Our team is printing and preparing your items.", icon: <Inventory />, status: "processing" },
  { label: "Shipped", desc: "Your order is on its way! Track with the courier ID below.", icon: <LocalShipping />, status: "shipped" },
  { label: "Delivered", desc: "Package delivered. Enjoy your Onwly! 🎉", icon: <CelebrationOutlined />, status: "delivered" },
];

const STATUS_ORDER = { confirmed: 0, processing: 1, shipped: 2, delivered: 3 };

export function OrderTrackingPage({ setPage }) {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const handleSearch = async () => {
    if (!orderId.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);

    const trimmed = orderId.trim();
    try {
      const data = await trackOrder(trimmed);
      setOrder({ ...data, total: data.total * 84 });
    } catch {
      if (trimmed.toUpperCase().includes("DEMO") || trimmed === "1234") {
        setOrder(MOCK_TRACK); // demo mode — lets you preview the UI before real orders exist
      } else {
        setError("Order not found. Try 'DEMO1234' to see a sample.");
      }
    }
    setLoading(false);
  };

  const activeStep = order ? (STATUS_ORDER[order.status] ?? 0) : 0;

  return (
    <Box sx={{ maxWidth: 760, mx: "auto", px: { xs: 2, sm: 4 }, py: 6 }}>
      <Box sx={{ mb: 5, textAlign: "center" }}>
        <Chip label="Order Tracking" sx={{ mb: 1.5, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
        <Typography variant="h4" fontWeight={800} gutterBottom>Track Your Order</Typography>
        <Typography color="text.secondary">Enter your order ID or Razorpay payment ID</Typography>
      </Box>

      {/* Search box */}
      <Card elevation={0} sx={{ borderRadius: 3, mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              placeholder="e.g. DEMO1234 or pay_xxxxxxxx"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              label="Order ID / Payment ID"
            />
            <Button
              variant="contained"
              startIcon={<Search />}
              onClick={handleSearch}
              disabled={loading}
              sx={{ px: 4, whiteSpace: "nowrap" }}
              size="large"
            >
              {loading ? "Searching…" : "Track"}
            </Button>
          </Stack>

          {user && (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
              Tip: find your order ID in your Dashboard → Orders.
            </Typography>
          )}

          {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>}
        </CardContent>
      </Card>

      {/* Order details + tracker */}
      {order && (
        <Box>
          {/* Order summary card */}
          <Card elevation={0} sx={{ borderRadius: 3, mb: 3, background: `linear-gradient(135deg, ${C.olive}12 0%, ${C.oliveLight}08 100%)` }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 2 }}>
                <Box>
                  <Typography variant="overline" color="text.secondary">Order ID</Typography>
                  <Typography variant="h6" fontWeight={700} fontFamily="monospace">#{(order.id || "DEMO1234").toString().slice(-8).toUpperCase()}</Typography>
                </Box>
                <Chip
                  label={order.status?.toUpperCase() || "CONFIRMED"}
                  sx={{
                    backgroundColor: order.status === "delivered" ? "#dcfce7" : order.status === "shipped" ? "#dbeafe" : "#FFE4EC",
                    color: order.status === "delivered" ? "#166534" : order.status === "shipped" ? "#1e40af" : C.oliveDeep,
                    fontWeight: 800,
                    fontSize: "0.75rem",
                  }}
                />
              </Box>

              <Divider sx={{ mb: 2 }} />

              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Items</Typography>
                  <Typography variant="body2" fontWeight={600}>{order.items_summary}</Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Total Paid</Typography>
                    <Typography variant="body1" fontWeight={700} color="primary">₹{order.total?.toLocaleString("en-IN") || "—"}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Ordered On</Typography>
                    <Typography variant="body2" fontWeight={600}>{order.created_at ? new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</Typography>
                  </Box>
                  {order.estimated_delivery && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Est. Delivery</Typography>
                      <Typography variant="body2" fontWeight={600} sx={{ color: "#16a34a" }}>{order.estimated_delivery}</Typography>
                    </Box>
                  )}
                </Box>

                {order.delivery_address && (
                  <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                    <LocationOn sx={{ color: C.oliveDeep, fontSize: 16, mt: 0.2 }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">Delivery Address</Typography>
                      <Typography variant="body2">{order.delivery_name && `${order.delivery_name}, `}{order.delivery_address}</Typography>
                    </Box>
                  </Box>
                )}

                {order.tracking_id && (
                  <Paper elevation={0} sx={{ p: 1.5, backgroundColor: "#f0fdf4", borderRadius: 2, border: "1px solid #bbf7d0" }}>
                    <Typography variant="caption" color="text.secondary">Courier Tracking ID</Typography>
                    <Typography variant="body2" fontWeight={700} fontFamily="monospace">{order.tracking_id}</Typography>
                  </Paper>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Stepper */}
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Shipment Progress</Typography>
              <Stepper activeStep={activeStep} orientation="vertical">
                {STEPS.map((step, index) => (
                  <Step key={step.label} completed={index < activeStep}>
                    <StepLabel
                      icon={
                        index <= activeStep
                          ? <CheckCircle sx={{ color: C.olive, fontSize: 26 }} />
                          : <Box sx={{ width: 26, height: 26, borderRadius: "50%", border: `2px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              {React.cloneElement(step.icon, { sx: { fontSize: 14, color: C.inkFade } })}
                            </Box>
                      }
                    >
                      <Typography variant="subtitle2" fontWeight={700} color={index <= activeStep ? C.ink : "text.secondary"}>
                        {step.label}
                        {index === activeStep && <Chip label="Current" size="small" sx={{ ml: 1.5, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700, fontSize: "0.65rem" }} />}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">{step.desc}</Typography>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </CardContent>
          </Card>

          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Button variant="outlined" onClick={() => setPage("dashboard")} sx={{ mr: 2 }}>Go to Dashboard</Button>
            <Button variant="text" onClick={() => { setOrder(null); setOrderId(""); }}>Track Another Order</Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default OrderTrackingPage;
