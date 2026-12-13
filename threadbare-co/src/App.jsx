import React, { useRef, useState } from "react";
import { Check } from "lucide-react";
import { C } from "./theme.js";
import { Nav } from "./components/Nav.jsx";
import { Footer } from "./components/Footer.jsx";
import { LoginModal } from "./components/LoginModal.jsx";
import { WhatsAppButton } from "./components/WhatsAppButton.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { AboutPage } from "./pages/AboutPage.jsx";
import { MensPage } from "./pages/MensPage.jsx";
import { WomensPage } from "./pages/WomensPage.jsx";
import { AccessoriesPage } from "./pages/AccessoriesPage.jsx";
import { CouplesPage } from "./pages/CouplesPage.jsx";
import { CustomizeStudio } from "./pages/CustomizeStudio.jsx";
import { CartPage } from "./pages/CartPage.jsx";
import { WishlistPage } from "./pages/WishlistPage.jsx";
import { OrderTrackingPage } from "./pages/OrderTrackingPage.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { AdminPanel } from "./pages/admin/AdminPanel.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { MENS_COLORS } from "./data/products.js";

export default function App() {
  const [page, setPage] = useState("home");
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [customizeSeed, setCustomizeSeed] = useState(null);
  const [toast, setToast] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const pendingAction = useRef(null);
  const { user, profile } = useAuth();

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2600);
  };

  const requireLogin = (action) => {
    if (user) { action(); return; }
    pendingAction.current = action;
    setShowLogin(true);
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    showToast("Welcome! You're signed in.");
    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) action();
  };

  const addToCart = (item) => {
    setCart((c) => {
      const existing = c.find((x) => x.id === item.id && x.size === item.size && x.color?.hex === item.color?.hex);
      if (existing) return c.map((x) => x === existing ? { ...x, qty: x.qty + (item.qty || 1) } : x);
      return [...c, { ...item, qty: item.qty || 1 }];
    });
    showToast(`"${item.name}" added to cart`);
  };

  const toggleWishlist = (item) => {
    setWishlist((w) => {
      const exists = w.find((x) => x.id === item.id);
      if (exists) { showToast(`"${item.name}" removed from wishlist`); return w.filter((x) => x.id !== item.id); }
      showToast(`"${item.name}" saved to wishlist ❤️`);
      return [...w, item];
    });
  };

  const isWishlisted = (id) => wishlist.some((x) => x.id === id);

  const shirtColorFallback = MENS_COLORS[2].hex;

  const goCustomize = (product, colorIdx) => {
    setCustomizeSeed(product
      ? { ...product, colors: product.colors ? [product.colors[colorIdx]] : [{ hex: shirtColorFallback }] }
      : null);
    setPage("customize");
    window.scrollTo(0, 0);
  };

  const goCustomizeDraft = (draft) => {
    setCustomizeSeed({ colors: [{ hex: draft.color }] });
    setPage("customize");
  };

  const saveDraft = (draft) => {
    setSavedDesigns((d) => [...d, draft]);
    showToast("Design saved to your account");
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const wishlistCount = wishlist.length;

  const goToPage = (p) => { setPage(p); window.scrollTo(0, 0); };

  let content;
  if (page === "home") content = <HomePage setPage={goToPage} goCustomize={() => goCustomize(null, 0)} onToggleWishlist={toggleWishlist} isWishlisted={isWishlisted} />;
  else if (page === "about") content = <AboutPage />;
  else if (page === "mens") content = <MensPage onAddToCart={addToCart} onCustomize={goCustomize} onToggleWishlist={toggleWishlist} isWishlisted={isWishlisted} />;
  else if (page === "womens") content = <WomensPage onAddToCart={addToCart} onCustomize={goCustomize} onToggleWishlist={toggleWishlist} isWishlisted={isWishlisted} />;
  else if (page === "accessories") content = <AccessoriesPage onAddToCart={addToCart} onToggleWishlist={toggleWishlist} isWishlisted={isWishlisted} />;
  else if (page === "couples") content = <CouplesPage onAddToCart={addToCart} onCustomize={goCustomize} />;
  else if (page === "customize") content = <CustomizeStudio initialProduct={customizeSeed} onAddToCart={addToCart} onSaveDraft={saveDraft} requireLogin={requireLogin} />;
  else if (page === "cart") content = <CartPage cart={cart} setCart={setCart} setPage={goToPage} requireLogin={requireLogin} isLoggedIn={!!user} showToast={showToast} />;
  else if (page === "wishlist") content = <WishlistPage wishlist={wishlist} onRemove={toggleWishlist} onAddToCart={addToCart} setPage={goToPage} />;
  else if (page === "track") content = <OrderTrackingPage setPage={goToPage} />;
  else if (page === "dashboard") content = <Dashboard savedDesigns={savedDesigns} setPage={goToPage} goCustomizeDraft={goCustomizeDraft} />;
  else if (page === "admin") content = profile?.role?.trim().toLowerCase() === "admin" ? <AdminPanel setPage={goToPage} /> : <HomePage setPage={goToPage} goCustomize={() => goCustomize(null, 0)} onToggleWishlist={toggleWishlist} isWishlisted={isWishlisted} />;

  return (
    <div className="min-h-screen f-body" style={{ backgroundColor: C.cream }}>
      <Nav
        page={page}
        setPage={goToPage}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onAccountClick={() => requireLogin(() => goToPage("dashboard"))}
        onLoginClick={() => setShowLogin(true)}
        onAdminClick={() => goToPage("admin")}
      />
      <main key={page} className="fade-up">{content}</main>
      <Footer setPage={goToPage} />

      {/* WhatsApp floating button */}
      <WhatsAppButton />

      <LoginModal
        open={showLogin}
        onClose={() => { setShowLogin(false); pendingAction.current = null; }}
        onSuccess={handleLoginSuccess}
      />

      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] f-body text-sm px-5 py-3 rounded-full flex items-center gap-2 fade-up shadow-lg"
          style={{ backgroundColor: C.ink, color: C.paper, whiteSpace: "nowrap" }}
        >
          <Check size={15} color={C.oliveLight} />
          {toast.msg}
        </div>
      )}
    </div>
  );
}
