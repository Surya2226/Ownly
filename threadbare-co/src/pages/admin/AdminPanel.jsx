import React, { useEffect, useState } from "react";
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, IconButton,
  Table, TableHead, TableRow, TableCell, TableBody, Paper, Tabs, Tab,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select,
  MenuItem, FormControl, InputLabel, Switch, FormControlLabel, Stack,
  Avatar, Badge, LinearProgress, Tooltip, Alert,
} from "@mui/material";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from "recharts";
import {
  TrendingUp, ShoppingBag, People, Inventory, Add, ToggleOff, ToggleOn,
  Visibility, CheckCircle, Cancel, LocalShipping, Refresh,
} from "@mui/icons-material";
import { C } from "../../theme.js";
import {
  getAllOrders, getProducts, upsertProduct, setProductStock, updateOrderStatus,
} from "../../lib/api.js";
import { MENS_PRODUCTS, WOMENS_PRODUCTS, ACCESSORIES } from "../../data/products.js";

const CHART_COLORS = [C.olive, C.oliveDeep, C.rust, "#A8A296", "#5C6B47", "#9C5F3C"];

const DAILY_SALES = [
  { day: "Mon", sales: 12400, orders: 5 },
  { day: "Tue", sales: 18700, orders: 8 },
  { day: "Wed", sales: 9800, orders: 4 },
  { day: "Thu", sales: 23400, orders: 10 },
  { day: "Fri", sales: 31200, orders: 13 },
  { day: "Sat", sales: 42000, orders: 18 },
  { day: "Sun", sales: 28500, orders: 12 },
];

const MONTHLY_SALES = [
  { month: "Jan", sales: 124000, orders: 52 },
  { month: "Feb", sales: 98000, orders: 41 },
  { month: "Mar", sales: 145000, orders: 61 },
  { month: "Apr", sales: 167000, orders: 70 },
  { month: "May", sales: 189000, orders: 79 },
  { month: "Jun", sales: 212000, orders: 89 },
  { month: "Jul", sales: 198000, orders: 83 },
];

const YEARLY_SALES = [
  { year: "2023", sales: 980000, orders: 412 },
  { year: "2024", sales: 1240000, orders: 521 },
  { year: "2025", sales: 1870000, orders: 784 },
  { year: "2026", sales: 935000, orders: 392 },
];

const CATEGORY_PIE = [
  { name: "Men's", value: 42 },
  { name: "Women's", value: 31 },
  { name: "Accessories", value: 15 },
  { name: "Couples", value: 8 },
  { name: "Custom", value: 4 },
];

const CUSTOMER_PIE = [
  { name: "New", value: 38 },
  { name: "Returning", value: 45 },
  { name: "VIP", value: 17 },
];

const STATS = [
  { label: "Today's Revenue", value: "₹42,000", icon: <TrendingUp />, delta: "+18% vs yesterday", color: C.olive },
  { label: "Orders Today", value: "18", icon: <ShoppingBag />, delta: "+3 vs yesterday", color: "#1976d2" },
  { label: "Total Customers", value: "1,248", icon: <People />, delta: "+12 this week", color: "#7b1fa2" },
  { label: "Products Listed", value: "24", icon: <Inventory />, delta: "3 out of stock", color: C.rust },
];

function StatCard({ stat }) {
  return (
    <Card elevation={0} sx={{ height: "100%", borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ p: 1.2, borderRadius: 2, backgroundColor: `${stat.color}18` }}>
            {React.cloneElement(stat.icon, { sx: { color: stat.color, fontSize: 22 } })}
          </Box>
          <Chip label={stat.delta} size="small" sx={{ backgroundColor: "#f0fdf4", color: "#166534", fontSize: "0.7rem", fontWeight: 600 }} />
        </Box>
        <Typography variant="h4" fontWeight={800}>{stat.value}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{stat.label}</Typography>
      </CardContent>
    </Card>
  );
}

function AddProductDialog({ open, onClose, onSave }) {
  const [form, setForm] = useState({ name: "", category: "mens", price: "", style: "Crew Neck", in_stock: true });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle fontWeight={700}>Add New Product</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField label="Product Name" value={form.name} onChange={set("name")} fullWidth placeholder="Bloom Crop Tee" />
          <TextField label="Price (₹)" type="number" value={form.price} onChange={set("price")} fullWidth placeholder="2100" />
          <FormControl fullWidth size="small">
            <InputLabel>Category</InputLabel>
            <Select value={form.category} onChange={set("category")} label="Category">
              {["mens", "womens", "accessories", "couples"].map(c => <MenuItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControlLabel control={<Switch checked={form.in_stock} onChange={set("in_stock")} color="primary" />} label="In Stock" />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={onClose} variant="outlined">Cancel</Button>
        <Button onClick={() => { onSave(form); onClose(); }} variant="contained" disabled={!form.name || !form.price}>
          Save Product
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const STATUS_COLOR = {
  confirmed: "success", processing: "info", shipped: "primary",
  delivered: "success", cancelled: "error", pending: "warning",
};

export function AdminPanel({ setPage }) {
  const [tab, setTab] = useState(0);
  const [salesRange, setSalesRange] = useState("monthly");
  const [products, setProducts] = useState([...MENS_PRODUCTS, ...WOMENS_PRODUCTS, ...ACCESSORIES]);
  const [orders, setOrders] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([getProducts(), getAllOrders()])
      .then(([prods, ords]) => {
        if (prods?.length) setProducts(prods);
        if (ords?.length) setOrders(ords);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const salesData = salesRange === "daily" ? DAILY_SALES : salesRange === "monthly" ? MONTHLY_SALES : YEARLY_SALES;
  const salesKey = salesRange === "daily" ? "day" : salesRange === "monthly" ? "month" : "year";

  const toggleStock = async (id, current) => {
    setProducts((ps) => ps.map((p) => p.id === id ? { ...p, in_stock: !current } : p));
    await setProductStock(id, !current).catch(console.error);
  };

  const handleAddProduct = async (form) => {
    const saved = await upsertProduct({ ...form, price: parseFloat(form.price) / 84 }).catch(() => form);
    setProducts((ps) => [...ps, saved]);
  };

  const handleOrderStatus = async (id, status) => {
    setOrders((os) => os.map((o) => o.id === id ? { ...o, status } : o));
    await updateOrderStatus(id, status).catch(console.error);
  };

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", px: { xs: 2, sm: 4 }, py: 5 }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 4 }}>
        <Box>
          <Chip label="Admin Dashboard" size="small" sx={{ mb: 1, backgroundColor: "#FFE4EC", color: C.oliveDeep, fontWeight: 700 }} />
          <Typography variant="h4" fontWeight={800}>Onwly Admin</Typography>
          <Typography variant="body2" color="text.secondary">Manage your store, products, and orders</Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={() => window.location.reload()} size="small">
          Refresh
        </Button>
      </Box>

      {loading && <LinearProgress sx={{ mb: 3, borderRadius: 2 }} />}

      <Paper elevation={0} sx={{ borderRadius: 3, border: `1.5px solid ${C.line}`, overflow: "hidden", mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab label="Dashboard" />
          <Tab label="Orders" />
          <Tab label="Products" />
          <Tab label="Analytics" />
        </Tabs>
      </Paper>

      {/* DASHBOARD TAB */}
      {tab === 0 && (
        <Box>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {STATS.map((s) => <Grid item xs={12} sm={6} lg={3} key={s.label}><StatCard stat={s} /></Grid>)}
          </Grid>

          {/* Sales chart */}
          <Card elevation={0} sx={{ borderRadius: 3, mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
                <Typography variant="h6" fontWeight={700}>Sales Overview</Typography>
                <Stack direction="row" spacing={1}>
                  {["daily", "monthly", "yearly"].map((r) => (
                    <Button key={r} size="small" variant={salesRange === r ? "contained" : "outlined"}
                      onClick={() => setSalesRange(r)} sx={{ textTransform: "capitalize", px: 2 }}>
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </Button>
                  ))}
                </Stack>
              </Box>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={salesData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke={C.line} />
                  <XAxis dataKey={salesKey} tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <RTooltip formatter={(v, n) => [n === "sales" ? `₹${v.toLocaleString("en-IN")}` : v, n === "sales" ? "Revenue" : "Orders"]} />
                  <Bar dataKey="sales" fill={C.olive} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="orders" fill={C.line} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Pie charts */}
          <Grid container spacing={3}>
            {[
              { title: "Sales by Category", data: CATEGORY_PIE },
              { title: "Customer Segments", data: CUSTOMER_PIE },
            ].map(({ title, data }) => (
              <Grid item xs={12} md={6} key={title}>
                <Card elevation={0} sx={{ borderRadius: 3, height: "100%" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>{title}</Typography>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                          {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                        </Pie>
                        <Legend iconType="circle" iconSize={10} />
                        <RTooltip formatter={(v) => [`${v}%`]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* ORDERS TAB */}
      {tab === 1 && (
        <Card elevation={0} sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: 3, borderBottom: `1px solid ${C.line}` }}>
              <Typography variant="h6" fontWeight={700}>Customer Orders</Typography>
              <Typography variant="body2" color="text.secondary">{orders.length || 0} total orders</Typography>
            </Box>
            {orders.length === 0 ? (
              <Box sx={{ p: 6, textAlign: "center" }}>
                <ShoppingBag sx={{ fontSize: 48, color: C.line, mb: 2 }} />
                <Typography color="text.secondary">No orders yet. Orders from customers will appear here.</Typography>
              </Box>
            ) : (
              <Box sx={{ overflowX: "auto" }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#FFF5F8" }}>
                      {["Order ID", "Customer", "Items", "Total", "Status", "Date", "Actions"].map((h) => (
                        <TableCell key={h} sx={{ fontWeight: 700, fontSize: "0.8rem", color: C.inkFade }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((o) => (
                      <TableRow key={o.id} hover>
                        <TableCell><Typography variant="caption" fontFamily="monospace">#{o.id?.slice(0, 8)}</Typography></TableCell>
                        <TableCell>{o.profiles?.name || o.delivery_name || "—"}</TableCell>
                        <TableCell><Typography variant="caption" noWrap sx={{ maxWidth: 180, display: "block" }}>{o.items_summary}</Typography></TableCell>
                        <TableCell fontWeight={600}>₹{(o.total * 84).toLocaleString("en-IN")}</TableCell>
                        <TableCell><Chip label={o.status || "pending"} color={STATUS_COLOR[o.status] || "default"} size="small" /></TableCell>
                        <TableCell><Typography variant="caption">{o.created_at ? new Date(o.created_at).toLocaleDateString("en-IN") : "—"}</Typography></TableCell>
                        <TableCell>
                          <FormControl size="small" sx={{ minWidth: 130 }}>
                            <Select value={o.status || "pending"} onChange={(e) => handleOrderStatus(o.id, e.target.value)} displayEmpty>
                              {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map(s => (
                                <MenuItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* PRODUCTS TAB */}
      {tab === 2 && (
        <Box>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
            <Button variant="contained" startIcon={<Add />} onClick={() => setShowAddProduct(true)}>
              Add Product
            </Button>
          </Box>
          <Card elevation={0} sx={{ borderRadius: 3 }}>
            <Box sx={{ overflowX: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#FFF5F8" }}>
                    {["Product", "Category", "Price", "In Stock", "Toggle"].map((h) => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: "0.8rem", color: C.inkFade }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Box sx={{ width: 36, height: 36, borderRadius: 1.5, backgroundColor: p.colors?.[0]?.hex || p.color || C.creamDeep }} />
                          <Typography variant="body2" fontWeight={600}>{p.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell><Chip label={p.category} size="small" variant="outlined" /></TableCell>
                      <TableCell fontWeight={600}>₹{((p.price || 0) * 84).toLocaleString("en-IN")}</TableCell>
                      <TableCell>
                        <Chip
                          label={p.in_stock !== false ? "In Stock" : "Out of Stock"}
                          color={p.in_stock !== false ? "success" : "error"}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={p.in_stock !== false}
                          onChange={() => toggleStock(p.id, p.in_stock !== false)}
                          color="primary"
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Card>
          <AddProductDialog open={showAddProduct} onClose={() => setShowAddProduct(false)} onSave={handleAddProduct} />
        </Box>
      )}

      {/* ANALYTICS TAB */}
      {tab === 3 && (
        <Box>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card elevation={0} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Revenue Trend — Monthly</Typography>
                  <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={MONTHLY_SALES}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.line} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                      <RTooltip formatter={(v, n) => [n === "sales" ? `₹${v.toLocaleString("en-IN")}` : v, n === "sales" ? "Revenue" : "Orders"]} />
                      <Line type="monotone" dataKey="sales" stroke={C.olive} strokeWidth={3} dot={{ fill: C.olive, r: 5 }} />
                      <Line type="monotone" dataKey="orders" stroke={C.rust} strokeWidth={2} dot={{ fill: C.rust, r: 4 }} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card elevation={0} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Top Categories</Typography>
                  {CATEGORY_PIE.map((c, i) => (
                    <Box key={c.name} sx={{ mb: 2 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                        <Typography variant="body2" color="text.secondary">{c.value}%</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={c.value}
                        sx={{ height: 8, borderRadius: 4, backgroundColor: "#FFE4EC", "& .MuiLinearProgress-bar": { backgroundColor: CHART_COLORS[i], borderRadius: 4 } }}
                      />
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card elevation={0} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Yearly Comparison</Typography>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={YEARLY_SALES} barCategoryGap="30%">
                      <CartesianGrid strokeDasharray="3 3" stroke={C.line} />
                      <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                      <RTooltip formatter={(v) => [`₹${v.toLocaleString("en-IN")}`]} />
                      <Bar dataKey="sales" fill={C.olive} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
}

export default AdminPanel;
