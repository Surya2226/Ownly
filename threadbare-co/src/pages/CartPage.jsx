import React, { useState } from "react";
import {
  Box, Grid, Card, CardContent, Typography, Button, IconButton, Chip,
  TextField, Stack, Divider, Dialog, DialogTitle, DialogContent,
  DialogActions, Alert, Paper, Avatar,
} from "@mui/material";
import {
  Add, Remove, Delete, ShoppingCart, CreditCard, ArrowForward,
  LocalShipping, VerifiedUser, AccessTime, Close,
} from "@mui/icons-material";
import { C } from "../theme.js";
import { TshirtSVG } from "../components/TshirtSVG.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { createOrder, createRazorpayOrder, verifyRazorpayPayment } from "../lib/api.js";

function CheckoutDialog({ open, onClose, total, cart, onSuccess }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "", pincode: "", city: "" });
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const { user, profile } = useAuth();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    if (!form.name.trim()) return "Please enter your full name.";
    if (!form.phone.trim() || form.phone.length < 10) return "Please enter a valid phone number.";
    if (!form.address.trim()) return "Please enter your delivery address.";
    if (!form.city.trim()) return "Please enter your city.";
    if (!form.pincode.trim() || form.pincode.length < 6) return "Please enter a valid 6-digit PIN code.";
    return null;
  };

  const handlePay = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setPaying(true);
    try {
      const fullAddress = `${form.address}, ${form.city} - ${form.pincode}`;

      // Step 1: ask the backend to create the payment order. The backend
      // decides which gateway is active (Razorpay or Stripe) — the frontend
      // doesn't need to know or care which one.
      const order = await createRazorpayOrder(total);

      const finalizeOrder = async (paymentResult) => {
        // Step 3: record the order. The backend derives the user from the
        // JWT itself — we never send user_id from the client.
        await createOrder({
          items_summary: cart.map((i) => `${i.name} × ${i.qty}`).join(", "),
          total: total / 84,
          payment_method: order.provider || "razorpay",
          razorpay_order_id: order.id,
          razorpay_payment_id: paymentResult.payment_id,
          delivery_address: fullAddress,
          delivery_name: form.name,
          delivery_phone: form.phone,
        }).catch(console.error);
        onSuccess(paymentResult);
      };

      if (window.Razorpay && order.provider !== "stripe") {
        const options = {
          key: order.key,
          order_id: order.id,
          amount: order.amount,
          currency: order.currency || "INR",
          name: "Onwly",
          description: `Order (${cart.reduce((s, i) => s + i.qty, 0)} items)`,
          handler: async (response) => {
            // Step 2: verify the payment server-side before treating it as
            // real. Never trust a client-reported "it succeeded".
            try {
              const verified = await verifyRazorpayPayment({
                order_id: response.razorpay_order_id,
                payment_id: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              });
              await finalizeOrder(verified);
            } catch (verifyErr) {
              setError(verifyErr.message || "Payment verification failed. If money was deducted, contact support.");
            }
          },
          prefill: { name: form.name || profile?.name || "", email: user?.email || "", contact: form.phone || profile?.phone || "" },
          theme: { color: C.olive },
          modal: { backdropclose: false },
        };
        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", () => setError("Payment failed. Please try again."));
        rzp.open();
      } else {
        // Demo fallback when the Razorpay script isn't loaded yet (e.g. dev
        // environment) — still goes through verify so the flow matches prod.
        const verified = await verifyRazorpayPayment({
          order_id: order.id,
          payment_id: "pay_demo_" + Date.now(),
          signature: "demo",
        });
        await finalizeOrder(verified);
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ pb: 0 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Chip label="Secure Checkout" size="small" sx={{ mb: 0.5, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
            <Typography variant="h6" fontWeight={800}>Complete Your Order</Typography>
          </Box>
          <IconButton onClick={onClose} size="small"><Close /></IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={2.5}>
          {/* Delivery details */}
          <Box>
            <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 1.5 }}>Delivery Details</Typography>
            <Stack spacing={2}>
              <TextField label="Full Name" value={form.name} onChange={set("name")} fullWidth required />
              <TextField label="Phone Number" type="tel" value={form.phone} onChange={set("phone")} fullWidth required placeholder="+91 98765 43210" />
              <TextField label="Street Address" value={form.address} onChange={set("address")} fullWidth required multiline rows={2} />
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <TextField label="City" value={form.city} onChange={set("city")} fullWidth required />
                <TextField label="PIN Code" value={form.pincode} onChange={set("pincode")} fullWidth required inputProps={{ maxLength: 6 }} />
              </Box>
            </Stack>
          </Box>

          {/* Order summary */}
          <Paper elevation={0} sx={{ p: 2.5, backgroundColor: "#FFF5F8", borderRadius: 2 }}>
            <Typography variant="overline" color="text.secondary" display="block" gutterBottom>Order Summary</Typography>
            {cart.map((item) => (
              <Box key={item.id} sx={{ display: "flex", justifyContent: "space-between", mb: 0.8 }}>
                <Typography variant="body2" color="text.secondary">{item.name} × {item.qty}</Typography>
                <Typography variant="body2" fontWeight={600}>₹{(item.qty * item.price * 84).toLocaleString("en-IN")}</Typography>
              </Box>
            ))}
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="subtitle1" fontWeight={800}>Total</Typography>
              <Typography variant="subtitle1" fontWeight={800} color="primary">₹{total.toLocaleString("en-IN")}</Typography>
            </Box>
          </Paper>

          {/* Trust badges */}
          <Box sx={{ display: "flex", gap: 3, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              { icon: <VerifiedUser sx={{ fontSize: 16, color: C.olive }} />, text: "Secure Payment" },
              { icon: <LocalShipping sx={{ fontSize: 16, color: C.olive }} />, text: "Free Shipping" },
              { icon: <AccessTime sx={{ fontSize: 16, color: C.olive }} />, text: "Ships in 4 days" },
            ].map((b) => (
              <Box key={b.text} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {b.icon}
                <Typography variant="caption" fontWeight={600} color="text.secondary">{b.text}</Typography>
              </Box>
            ))}
          </Box>

          {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, flexDirection: "column", gap: 1 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          startIcon={<CreditCard />}
          onClick={handlePay}
          disabled={paying}
          sx={{ py: 1.6 }}
        >
          {paying ? "Opening Razorpay…" : `Pay ₹${total.toLocaleString("en-IN")} with Razorpay`}
        </Button>
        <Typography variant="caption" color="text.secondary" textAlign="center">
          🔒 Secured by Razorpay · UPI · Cards · Net Banking · Wallets
        </Typography>
      </DialogActions>
    </Dialog>
  );
}

export function CartPage({ cart, setCart, setPage, requireLogin, isLoggedIn, showToast }) {
  const [showCheckout, setShowCheckout] = useState(false);

  const update = (id, delta) =>
    setCart((c) => c.map((i) => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  const remove = (id) => setCart((c) => c.filter((i) => i.id !== id));

  const subtotal = cart.reduce((s, i) => s + i.qty * (i.price * 84), 0);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const handleCheckout = () => requireLogin(() => setShowCheckout(true));

  const handlePaymentSuccess = () => {
    setShowCheckout(false);
    setCart([]);
    showToast("Order placed successfully! 🎉");
    setTimeout(() => setPage("dashboard"), 1500);
  };

  if (cart.length === 0) {
    return (
      <Box sx={{ maxWidth: 560, mx: "auto", textAlign: "center", py: 18, px: 3 }}>
        <ShoppingCart sx={{ fontSize: 64, color: C.line, mb: 2 }} />
        <Typography variant="h4" fontWeight={800} gutterBottom>Your cart is empty</Typography>
        <Typography color="text.secondary" sx={{ mb: 5 }}>Pick something you love and come back here.</Typography>
        <Stack direction="row" spacing={2} justifyContent="center">
          <Button variant="contained" onClick={() => setPage("mens")} size="large">Shop Men's</Button>
          <Button variant="outlined" onClick={() => setPage("womens")} size="large">Shop Women's</Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      <Box sx={{ mb: 4 }}>
        <Chip label={`${cart.reduce((s, i) => s + i.qty, 0)} items`} sx={{ mb: 1, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
        <Typography variant="h4" fontWeight={800}>Your Cart</Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Cart items */}
        <Grid item xs={12} lg={7}>
          <Stack spacing={2}>
            {cart.map((item) => (
              <Card key={item.id} elevation={0} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 2.5, display: "flex", gap: 2.5 }}>
                  <Box sx={{ width: 90, height: 100, borderRadius: 2, backgroundColor: "#FFF5F8", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <TshirtSVG color={item.color?.hex || "#EFEAE0"} className="w-16 h-20" />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <Box>
                        <Typography variant="body1" fontWeight={700}>{item.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.size && `Size: ${item.size}`}{item.color?.name && ` · ${item.color.name}`}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={() => remove(item.id)} sx={{ "&:hover": { backgroundColor: "#FFE4EC" } }}>
                        <Delete sx={{ color: C.rust, fontSize: 18 }} />
                      </IconButton>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", border: `1.5px solid ${C.line}`, borderRadius: 2, overflow: "hidden" }}>
                        <IconButton size="small" onClick={() => update(item.id, -1)} sx={{ borderRadius: 0 }}><Remove sx={{ fontSize: 14 }} /></IconButton>
                        <Typography sx={{ px: 2, fontWeight: 700, minWidth: 32, textAlign: "center" }}>{item.qty}</Typography>
                        <IconButton size="small" onClick={() => update(item.id, 1)} sx={{ borderRadius: 0 }}><Add sx={{ fontSize: 14 }} /></IconButton>
                      </Box>
                      <Typography variant="body1" fontWeight={800} color="primary">
                        ₹{(item.qty * item.price * 84).toLocaleString("en-IN")}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Grid>

        {/* Summary */}
        <Grid item xs={12} lg={5}>
          <Card elevation={0} sx={{ borderRadius: 3, position: "sticky", top: 90 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>Order Summary</Typography>
              <Stack spacing={1.5}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography color="text.secondary">Subtotal</Typography>
                  <Typography fontWeight={600}>₹{subtotal.toLocaleString("en-IN")}</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography color="text.secondary">GST (18%)</Typography>
                  <Typography fontWeight={600}>₹{gst.toLocaleString("en-IN")}</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography color="text.secondary">Shipping</Typography>
                  <Typography fontWeight={700} sx={{ color: "#16a34a" }}>FREE</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="h6" fontWeight={800}>Total</Typography>
                  <Typography variant="h6" fontWeight={800} color="primary">₹{total.toLocaleString("en-IN")}</Typography>
                </Box>
              </Stack>

              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<CreditCard />}
                endIcon={<ArrowForward />}
                onClick={handleCheckout}
                sx={{ mt: 3, py: 1.6 }}
              >
                Checkout with Razorpay
              </Button>

              <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2.5 }}>
                {[<VerifiedUser />, <LocalShipping />, <AccessTime />].map((icon, i) => (
                  <Box key={i} sx={{ color: C.olive }}>{icon}</Box>
                ))}
              </Stack>
              <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 0.5 }}>
                Secure · Free shipping · Ships in 4 days
              </Typography>

              <Button fullWidth variant="text" onClick={() => setPage("home")} sx={{ mt: 1, color: C.inkFade }}>
                Continue Shopping
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <CheckoutDialog
        open={showCheckout}
        onClose={() => setShowCheckout(false)}
        total={total}
        cart={cart}
        onSuccess={handlePaymentSuccess}
      />
    </Box>
  );
}

export default CartPage;
