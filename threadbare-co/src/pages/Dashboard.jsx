import React, { useEffect, useRef, useState } from "react";
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, Avatar,
  Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody,
  TextField, Stack, Rating, Alert, IconButton, Paper, Divider,
  LinearProgress,
} from "@mui/material";
import {
  ShoppingBag, Favorite, Star, LocationOn, Settings, PhotoCamera,
  Edit, Save, Logout,
} from "@mui/icons-material";
import { C } from "../theme.js";
import { TshirtSVG } from "../components/TshirtSVG.jsx";
import { MOCK_ORDERS, STATUS_TONE } from "../data/products.js";
import { useAuth } from "../context/AuthContext.jsx";
import { signOut, updateProfile, uploadAvatar, getUserOrders, submitReview } from "../lib/api.js";

const STATUS_COLOR = {
  confirmed: "success", processing: "info", shipped: "primary",
  delivered: "success", cancelled: "error", pending: "warning",
};

export function Dashboard({ savedDesigns, setPage, goCustomizeDraft }) {
  const [tab, setTab] = useState(0);
  const { user, profile, refreshProfile } = useAuth();
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [reviewProduct, setReviewProduct] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewDone, setReviewDone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (profile) setProfileForm({ name: profile.name || "", phone: profile.phone || "" });
  }, [profile]);

  useEffect(() => {
    if (user) getUserOrders().then((d) => { if (d?.length) setOrders(d); }).catch(() => {});
  }, [user]);

  const handleSignOut = async () => { await signOut(); setPage("home"); };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    try { await uploadAvatar(user.id, file); await refreshProfile(); }
    catch (err) { console.error(err); }
    finally { setUploading(false); }
  };

  const saveProfile = async () => {
    if (!user) return;
    setProfileSaving(true);
    try {
      await updateProfile(user.id, { name: profileForm.name, phone: profileForm.phone });
      await refreshProfile();
      setProfileMsg("Profile saved!");
      setTimeout(() => setProfileMsg(""), 2500);
    } catch { setProfileMsg("Error saving."); }
    finally { setProfileSaving(false); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewProduct || !reviewText) return;
    try {
      await submitReview({ product_id: reviewProduct, rating: reviewRating, review_text: reviewText });
      setReviewDone(true);
      setReviewText(""); setReviewProduct(""); setReviewRating(5);
      setTimeout(() => setReviewDone(false), 3000);
    } catch { setReviewDone(true); setTimeout(() => setReviewDone(false), 3000); }
  };

  const initial = profile?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "?";

  const tabs = [
    { label: "Orders", icon: <ShoppingBag sx={{ fontSize: 16 }} /> },
    { label: "Saved Designs", icon: <Favorite sx={{ fontSize: 16 }} /> },
    { label: "Write Review", icon: <Star sx={{ fontSize: 16 }} /> },
    { label: "Profile", icon: <Settings sx={{ fontSize: 16 }} /> },
  ];

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      {/* Profile header */}
      <Card elevation={0} sx={{ borderRadius: 3, mb: 4, background: `linear-gradient(135deg, ${C.olive}15 0%, ${C.oliveLight}10 100%)` }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
            {/* Avatar */}
            <Box sx={{ position: "relative" }}>
              <Avatar
                src={profile?.avatar_url}
                sx={{ width: 72, height: 72, fontSize: 28, fontWeight: 700, backgroundColor: C.olive, border: `3px solid white`, boxShadow: "0 4px 12px rgba(214,51,108,0.25)" }}
              >
                {!profile?.avatar_url && initial}
              </Avatar>
              <IconButton
                size="small"
                onClick={() => fileRef.current?.click()}
                sx={{ position: "absolute", bottom: -2, right: -2, backgroundColor: C.oliveDeep, color: "white", width: 24, height: 24, "&:hover": { backgroundColor: C.olive } }}
              >
                <PhotoCamera sx={{ fontSize: 12 }} />
              </IconButton>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={800}>{profile?.name || "Your Account"}</Typography>
              <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
              <Box sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}>
                {profile?.phone && <Chip label={profile.phone} size="small" variant="outlined" />}
                <Chip label="Customer" size="small" sx={{ backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
                {orders.length > 0 && <Chip label={`${orders.length} orders`} size="small" variant="outlined" />}
              </Box>
            </Box>

            <Button startIcon={<Logout />} onClick={handleSignOut} variant="outlined" size="small" color="error">
              Sign out
            </Button>
          </Box>
          {uploading && <LinearProgress sx={{ mt: 2, borderRadius: 2 }} />}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: `1.5px solid ${C.line}`, overflow: "hidden", mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          {tabs.map((t, i) => <Tab key={i} label={t.label} icon={t.icon} iconPosition="start" />)}
        </Tabs>
      </Paper>

      {/* ORDERS */}
      {tab === 0 && (
        <Card elevation={0} sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: 3, borderBottom: `1px solid ${C.line}` }}>
              <Typography variant="h6" fontWeight={700}>My Orders</Typography>
            </Box>
            {orders.length === 0 ? (
              <Box sx={{ p: 6, textAlign: "center" }}>
                <ShoppingBag sx={{ fontSize: 48, color: C.line, mb: 2 }} />
                <Typography color="text.secondary" gutterBottom>No orders yet.</Typography>
                <Button variant="contained" onClick={() => setPage("mens")} sx={{ mt: 1 }}>Shop Now</Button>
              </Box>
            ) : (
              <Box sx={{ overflowX: "auto" }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#FFF5F8" }}>
                      {["Order ID", "Items", "Total", "Status", "Date"].map((h) => (
                        <TableCell key={h} sx={{ fontWeight: 700, fontSize: "0.8rem", color: C.inkFade }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((o, i) => (
                      <TableRow key={o.id || i} hover>
                        <TableCell><Typography variant="caption" fontFamily="monospace">#{(o.id || i + 1001).toString().slice(-6)}</Typography></TableCell>
                        <TableCell><Typography variant="caption" noWrap sx={{ maxWidth: 180, display: "block" }}>{o.items_summary || o.item}</Typography></TableCell>
                        <TableCell fontWeight={600}>₹{((o.total || 0) * 84 || o.amount || 0).toLocaleString("en-IN")}</TableCell>
                        <TableCell><Chip label={o.status || "pending"} color={STATUS_COLOR[o.status] || "default"} size="small" /></TableCell>
                        <TableCell><Typography variant="caption">{o.created_at ? new Date(o.created_at).toLocaleDateString("en-IN") : o.date || "—"}</Typography></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* SAVED DESIGNS */}
      {tab === 1 && (
        <Box>
          {savedDesigns.length === 0 ? (
            <Card elevation={0} sx={{ borderRadius: 3, p: 6, textAlign: "center" }}>
              <Favorite sx={{ fontSize: 48, color: C.line, mb: 2 }} />
              <Typography color="text.secondary" gutterBottom>No saved designs yet.</Typography>
              <Button variant="contained" onClick={() => setPage("customize")} sx={{ mt: 1 }}>Create Design</Button>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {savedDesigns.map((d, i) => (
                <Grid item xs={12} sm={6} md={4} key={i}>
                  <Card elevation={0} sx={{ borderRadius: 3, "&:hover": { boxShadow: "0 8px 24px rgba(214,51,108,0.15)" }, transition: "box-shadow 0.2s" }}>
                    <Box sx={{ height: 160, backgroundColor: "#FFF5F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <TshirtSVG color={d.color} className="w-28 h-32" />
                    </Box>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="body2" fontWeight={700}>Design #{i + 1}</Typography>
                      <Typography variant="caption" color="text.secondary">Size: {d.size || "M"}</Typography>
                      <Button variant="outlined" size="small" fullWidth sx={{ mt: 1.5 }} onClick={() => goCustomizeDraft(d)}>
                        Edit Design
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* WRITE REVIEW */}
      {tab === 2 && (
        <Card elevation={0} sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Write a Review</Typography>
            <Box component="form" onSubmit={handleReviewSubmit}>
              <Stack spacing={3}>
                <TextField
                  label="Product (order ID or name)"
                  value={reviewProduct}
                  onChange={(e) => setReviewProduct(e.target.value)}
                  fullWidth
                  placeholder="e.g. Fieldwork Tee or order #1234"
                  required
                />
                <Box>
                  <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Rating</Typography>
                  <Rating
                    value={reviewRating}
                    onChange={(_, v) => setReviewRating(v)}
                    size="large"
                    sx={{ "& .MuiRating-iconFilled": { color: C.rust } }}
                  />
                </Box>
                <TextField
                  label="Your Review"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  multiline rows={4}
                  fullWidth
                  placeholder="Tell us about your experience with the product, quality, and delivery…"
                  required
                />
                {reviewDone && <Alert severity="success" sx={{ borderRadius: 2 }}>Thank you for your review! 🎉</Alert>}
                <Button type="submit" variant="contained" size="large" sx={{ alignSelf: "flex-start" }}>
                  Submit Review
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* PROFILE SETTINGS */}
      {tab === 3 && (
        <Card elevation={0} sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Profile Settings</Typography>
            <Stack spacing={3} sx={{ maxWidth: 480 }}>
              <TextField
                label="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Phone Number"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                fullWidth
              />
              <TextField label="Email" value={user?.email || ""} fullWidth disabled helperText="Email cannot be changed" />
              {profileMsg && <Alert severity={profileMsg.includes("Error") ? "error" : "success"} sx={{ borderRadius: 2 }}>{profileMsg}</Alert>}
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={saveProfile}
                disabled={profileSaving}
                sx={{ alignSelf: "flex-start" }}
              >
                {profileSaving ? "Saving…" : "Save Changes"}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

export default Dashboard;
