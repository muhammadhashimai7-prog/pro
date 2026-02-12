"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type View =
  | "home"
  | "products"
  | "cart"
  | "contact"
  | "about"
  | "testimonials"
  | "user-login"
  | "user-register"
  | "admin"
  | "dashboard";

type Product = {
  id: string;
  name: string;
  desc: string;
  price: number;
  image: string; // base64
  premium: boolean;
  createdAt: number;
};

type User = {
  email: string;
  password: string;
  createdAt: number;
};

const LS_KEYS = {
  PRODUCTS: "brandedshop_products",
  CART: "brandedshop_cart",
  USERS: "brandedshop_users",
  USER_SESSION: "brandedshop_user_session",
  ADMIN_SESSION: "brandedshop_admin_session",
};

function safeParse<T>(value: string | null, fallback: T): T {
  try {
    if (!value) return fallback;
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);
}

function uid() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function Page() {
  // -----------------------------
  // View / UI
  // -----------------------------
  const [view, setView] = useState<View>("home");
  const [mobileMenu, setMobileMenu] = useState(false);

  // -----------------------------
  // Data
  // -----------------------------
  const [products, setProducts] = useState<Product[]>([]);
  const [cartIds, setCartIds] = useState<string[]>([]);

  // -----------------------------
  // Auth
  // -----------------------------
  const [userLogged, setUserLogged] = useState(false);
  const [adminLogged, setAdminLogged] = useState(false);

  // User auth form
  const [uEmail, setUEmail] = useState("");
  const [uPass, setUPass] = useState("");

  // Admin auth form
  const [adminPass, setAdminPass] = useState("");

  // -----------------------------
  // Admin product form
  // -----------------------------
  const [pName, setPName] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pPrice, setPPrice] = useState<number>(0);
  const [pPremium, setPPremium] = useState(false);
  const [pImage, setPImage] = useState<string>("");

  const fileRef = useRef<HTMLInputElement | null>(null);

  // -----------------------------
  // Mount: load localStorage
  // -----------------------------
  useEffect(() => {
    const storedProducts = safeParse<Product[]>(
      localStorage.getItem(LS_KEYS.PRODUCTS),
      []
    );

    const storedCart = safeParse<string[]>(
      localStorage.getItem(LS_KEYS.CART),
      []
    );

    const userSession = localStorage.getItem(LS_KEYS.USER_SESSION) === "true";
    const adminSession = localStorage.getItem(LS_KEYS.ADMIN_SESSION) === "true";

    // If no products exist, seed some premium ones
    if (!storedProducts || storedProducts.length === 0) {
      const seeded: Product[] = [
        {
          id: uid(),
          name: "RGB Nova Headphones",
          desc: "Ultra clean sound, premium build, neon edge lighting.",
          price: 149,
          premium: true,
          createdAt: Date.now() - 400000,
          image:
            "data:image/svg+xml;base64," +
            btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#ec4899"/>
                  <stop offset="0.5" stop-color="#8b5cf6"/>
                  <stop offset="1" stop-color="#22d3ee"/>
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="#05070f"/>
              <circle cx="250" cy="250" r="190" fill="url(#g)" opacity="0.35"/>
              <circle cx="650" cy="300" r="220" fill="url(#g)" opacity="0.25"/>
              <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
                font-size="54" fill="white" font-family="Arial" font-weight="700">
                RGB Nova
              </text>
            </svg>
          `),
        },
        {
          id: uid(),
          name: "Cyber Minimal Watch",
          desc: "Minimal design, premium feel, everyday flex.",
          price: 89,
          premium: false,
          createdAt: Date.now() - 300000,
          image:
            "data:image/svg+xml;base64," +
            btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#22d3ee"/>
                  <stop offset="0.5" stop-color="#8b5cf6"/>
                  <stop offset="1" stop-color="#ec4899"/>
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="#070b1a"/>
              <rect x="140" y="120" width="620" height="360" rx="36" fill="url(#g)" opacity="0.28"/>
              <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
                font-size="54" fill="white" font-family="Arial" font-weight="700">
                CYBER WATCH
              </text>
            </svg>
          `),
        },
        {
          id: uid(),
          name: "Neon Street Sneakers",
          desc: "Street style. Lightweight. Premium comfort.",
          price: 129,
          premium: true,
          createdAt: Date.now() - 200000,
          image:
            "data:image/svg+xml;base64," +
            btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#f472b6"/>
                  <stop offset="0.5" stop-color="#a78bfa"/>
                  <stop offset="1" stop-color="#67e8f9"/>
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="#090a14"/>
              <path d="M160 380 C260 300, 360 430, 520 320 C620 250, 720 360, 780 310 L780 430 L160 430 Z"
                fill="url(#g)" opacity="0.32"/>
              <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
                font-size="54" fill="white" font-family="Arial" font-weight="700">
                NEON SNEAKERS
              </text>
            </svg>
          `),
        },
      ];
      setProducts(seeded);
      localStorage.setItem(LS_KEYS.PRODUCTS, JSON.stringify(seeded));
    } else {
      setProducts(storedProducts);
    }

    setCartIds(storedCart || []);
    setUserLogged(userSession);
    setAdminLogged(adminSession);
  }, []);

  // -----------------------------
  // Sync localStorage
  // -----------------------------
  useEffect(() => {
    localStorage.setItem(LS_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.CART, JSON.stringify(cartIds));
  }, [cartIds]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.USER_SESSION, userLogged ? "true" : "false");
  }, [userLogged]);

  useEffect(() => {
    localStorage.setItem(LS_KEYS.ADMIN_SESSION, adminLogged ? "true" : "false");
  }, [adminLogged]);

  // -----------------------------
  // Derived
  // -----------------------------
  const cartItems = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return cartIds.map((id) => map.get(id)).filter(Boolean) as Product[];
  }, [cartIds, products]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce((sum, p) => sum + p.price, 0);
  }, [cartItems]);

  const premiumCount = useMemo(() => {
    return products.filter((p) => p.premium).length;
  }, [products]);

  // -----------------------------
  // Helpers
  // -----------------------------
  function go(v: View) {
    setView(v);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addToCart(id: string) {
    if (!userLogged) {
      alert("Please login first to add items to cart.");
      go("user-login");
      return;
    }
    setCartIds((prev) => [...prev, id]);
  }

  function removeFromCart(index: number) {
    setCartIds((prev) => prev.filter((_, i) => i !== index));
  }

  function clearCart() {
    setCartIds([]);
  }

  // -----------------------------
  // Admin: add product
  // -----------------------------
  function resetAdminForm() {
    setPName("");
    setPDesc("");
    setPPrice(0);
    setPPremium(false);
    setPImage("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSizeMB = 2;
    const maxBytes = maxSizeMB * 1024 * 1024;

    if (file.size > maxBytes) {
      alert("Image too large. Please upload under 2MB.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result?.toString() || "";
      setPImage(result);
    };
    reader.readAsDataURL(file);
  }

  function adminAddProduct() {
    if (!pName.trim()) return alert("Product name required.");
    if (!pDesc.trim()) return alert("Product description required.");
    if (!pImage) return alert("Please upload product image.");
    if (!pPrice || pPrice <= 0) return alert("Price must be > 0.");

    const newP: Product = {
      id: uid(),
      name: pName.trim(),
      desc: pDesc.trim(),
      price: Number(pPrice),
      image: pImage,
      premium: pPremium,
      createdAt: Date.now(),
    };

    setProducts((prev) => [newP, ...prev]);
    resetAdminForm();
  }

  function adminDeleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCartIds((prev) => prev.filter((cid) => cid !== id));
  }

  // -----------------------------
  // Admin login
  // -----------------------------
  function adminLogin() {
    // demo password
    if (adminPass !== "admin123") {
      alert("Wrong admin password. Try: admin123");
      return;
    }
    setAdminLogged(true);
    setAdminPass("");
    go("dashboard");
  }

  function adminLogout() {
    setAdminLogged(false);
    go("home");
  }

  // -----------------------------
  // User Auth
  // -----------------------------
  function getUsers(): User[] {
    return safeParse<User[]>(localStorage.getItem(LS_KEYS.USERS), []);
  }

  function setUsers(users: User[]) {
    localStorage.setItem(LS_KEYS.USERS, JSON.stringify(users));
  }

  function userRegister() {
    const email = uEmail.trim().toLowerCase();
    const pass = uPass.trim();

    if (!email || !pass) return alert("Email & password required.");
    if (!email.includes("@")) return alert("Enter valid email.");
    if (pass.length < 4) return alert("Password must be at least 4 characters.");

    const users = getUsers();
    if (users.some((u) => u.email === email)) {
      alert("User already exists. Please login.");
      go("user-login");
      return;
    }

    users.push({ email, password: pass, createdAt: Date.now() });
    setUsers(users);

    alert("Registered successfully. Now login.");
    setUEmail("");
    setUPass("");
    go("user-login");
  }

  function userLogin() {
    const email = uEmail.trim().toLowerCase();
    const pass = uPass.trim();

    if (!email || !pass) return alert("Email & password required.");

    const users = getUsers();
    const ok = users.some((u) => u.email === email && u.password === pass);

    if (!ok) {
      alert("Invalid email or password.");
      return;
    }

    setUserLogged(true);
    setUEmail("");
    setUPass("");
    go("home");
  }

  function userLogout() {
    setUserLogged(false);
    clearCart();
    go("home");
  }

  // -----------------------------
  // UI classes
  // -----------------------------
  const glassCard =
    "bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl shadow-xl";
  const glassCardHover =
    "transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] hover:border-white/25";
  const btn =
    "px-4 py-2 rounded-xl font-semibold transition-all duration-300 active:scale-[0.98]";
  const btnPrimary =
    "bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 text-black hover:brightness-110";
  const btnGhost =
    "bg-white/10 border border-white/15 text-white hover:bg-white/15";
  const input =
    "w-full border border-white/15 bg-black/30 text-white placeholder:text-white/55 p-3 rounded-xl outline-none focus:ring-2 focus:ring-pink-500/40 transition";

  // -----------------------------
  // Components
  // -----------------------------
  function Navbar() {
    const linkBase =
      "text-white/80 hover:text-white transition-colors duration-200";

    return (
      <nav className="fixed top-0 left-0 w-full z-50 px-4 py-4">
        <div
          className={`${glassCard} ${glassCardHover} mx-auto max-w-6xl px-4 py-3 flex items-center justify-between`}
        >
          <button
            onClick={() => go("home")}
            className="flex items-center gap-2"
          >
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 shadow-lg" />
            <div className="text-left">
              <div className="text-white font-extrabold text-lg leading-5">
                BrandedShop
              </div>
              <div className="text-white/55 text-xs">Premium SPA Ecommerce</div>
            </div>
          </button>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-6">
            <button className={linkBase} onClick={() => go("products")}>
              Products
            </button>
            <button className={linkBase} onClick={() => go("cart")}>
              Cart{" "}
              <span className="ml-1 text-white/60">({cartIds.length})</span>
            </button>
            <button className={linkBase} onClick={() => go("about")}>
              About
            </button>
            <button className={linkBase} onClick={() => go("testimonials")}>
              Reviews
            </button>
            <button className={linkBase} onClick={() => go("contact")}>
              Contact
            </button>

            <div className="h-6 w-px bg-white/15" />

            <button
              className={`${btn} ${btnGhost}`}
              onClick={() => go(adminLogged ? "dashboard" : "admin")}
            >
              {adminLogged ? "Dashboard" : "Admin"}
            </button>

            {!userLogged ? (
              <button
                className={`${btn} ${btnPrimary}`}
                onClick={() => go("user-login")}
              >
                Login
              </button>
            ) : (
              <button className={`${btn} ${btnGhost}`} onClick={userLogout}>
                Logout
              </button>
            )}
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-2">
            <button
              className={`${btn} ${btnGhost}`}
              onClick={() => go("cart")}
            >
              Cart ({cartIds.length})
            </button>
            <button
              className={`${btn} ${btnGhost}`}
              onClick={() => setMobileMenu((s) => !s)}
              aria-label="menu"
            >
              <div className="space-y-1.5">
                <div className="h-[2px] w-6 bg-white/90" />
                <div className="h-[2px] w-6 bg-white/90" />
                <div className="h-[2px] w-6 bg-white/90" />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="md:hidden mx-auto max-w-6xl px-4 mt-3">
            <div className={`${glassCard} p-4 space-y-3`}>
              <button className="w-full text-left text-white/85" onClick={() => go("products")}>
                Products
              </button>
              <button className="w-full text-left text-white/85" onClick={() => go("about")}>
                About
              </button>
              <button className="w-full text-left text-white/85" onClick={() => go("testimonials")}>
                Reviews
              </button>
              <button className="w-full text-left text-white/85" onClick={() => go("contact")}>
                Contact
              </button>

              <div className="h-px bg-white/10" />

              <button
                className={`${btn} ${btnGhost} w-full`}
                onClick={() => go(adminLogged ? "dashboard" : "admin")}
              >
                {adminLogged ? "Dashboard" : "Admin"}
              </button>

              {!userLogged ? (
                <button
                  className={`${btn} ${btnPrimary} w-full`}
                  onClick={() => go("user-login")}
                >
                  Login
                </button>
              ) : (
                <button className={`${btn} ${btnGhost} w-full`} onClick={userLogout}>
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </nav>
    );
  }

  function Footer() {
    return (
      <footer className="mt-14 pb-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className={`${glassCard} p-6 text-center`}>
            <div className="text-white font-bold">BrandedShop</div>
            <div className="text-white/60 text-sm mt-1">
              © 2026 — Premium SPA Ecommerce UI (LocalStorage demo)
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // -----------------------------
  // Views
  // -----------------------------
  function Home() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className={`${glassCard} overflow-hidden`}>
            <div className="relative p-8 md:p-12">
              {/* RGB glow strip */}
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400" />

              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/80 text-sm">
                    <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                    Live • Premium UI • Single page
                  </div>

                  <h1 className="mt-5 text-4xl md:text-6xl font-extrabold leading-tight">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300">
                      Premium Ecommerce
                    </span>{" "}
                    that looks like real pages.
                  </h1>

                  <p className="mt-4 text-white/70 text-base md:text-lg">
                    This is a single <b>page.tsx</b> SPA, but it feels like a full
                    multi-page branded store — with auth, cart, admin dashboard,
                    and animations.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      className={`${btn} ${btnPrimary}`}
                      onClick={() => go("products")}
                    >
                      Explore Products
                    </button>
                    <button
                      className={`${btn} ${btnGhost}`}
                      onClick={() => go("about")}
                    >
                      Why BrandedShop?
                    </button>
                  </div>

                  <div className="mt-7 grid grid-cols-3 gap-3">
                    <div className={`${glassCard} p-4`}>
                      <div className="text-white/60 text-xs">Products</div>
                      <div className="text-white font-extrabold text-2xl">
                        {products.length}
                      </div>
                    </div>
                    <div className={`${glassCard} p-4`}>
                      <div className="text-white/60 text-xs">Premium</div>
                      <div className="text-white font-extrabold text-2xl">
                        {premiumCount}
                      </div>
                    </div>
                    <div className={`${glassCard} p-4`}>
                      <div className="text-white/60 text-xs">Cart</div>
                      <div className="text-white font-extrabold text-2xl">
                        {cartIds.length}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute -inset-10 bg-gradient-to-r from-pink-500/30 via-purple-500/25 to-cyan-400/25 blur-[80px]" />
                  <div className={`${glassCard} ${glassCardHover} p-6 relative`}>
                    <div className="text-white font-bold text-lg">
                      Featured Drop
                    </div>
                    <div className="text-white/60 text-sm mt-1">
                      Premium items • Clean animations • Smooth UX
                    </div>

                    <div className="mt-5 grid gap-4">
                      {products.slice(0, 2).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/10"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                          <div className="flex-1">
                            <div className="text-white font-semibold">
                              {p.name}
                            </div>
                            <div className="text-white/60 text-sm">
                              {formatMoney(p.price)}
                              {p.premium ? (
                                <span className="ml-2 text-xs px-2 py-1 rounded-full bg-yellow-400/20 border border-yellow-400/30 text-yellow-200">
                                  Premium
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <button
                            className={`${btn} ${btnPrimary}`}
                            onClick={() => addToCart(p.id)}
                          >
                            Add
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5">
                      <button
                        className={`${btn} ${btnGhost} w-full`}
                        onClick={() => go("products")}
                      >
                        View All Products →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick sections */}
          <div className="mt-8 grid md:grid-cols-3 gap-5">
            {[
              {
                title: "Premium UI",
                desc: "Dark branded background + glassmorphism cards.",
              },
              {
                title: "LocalStorage Sync",
                desc: "Cart, products, users — all saved automatically.",
              },
              {
                title: "Admin Dashboard",
                desc: "Add / delete products + image upload.",
              },
            ].map((x) => (
              <div key={x.title} className={`${glassCard} ${glassCardHover} p-6`}>
                <div className="text-white font-bold text-lg">{x.title}</div>
                <div className="text-white/65 mt-2">{x.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  function Products() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                Products
              </h2>
              <p className="text-white/65 mt-2">
                Tap <b>Add</b> to push items into cart (LocalStorage synced).
              </p>
            </div>

            <button className={`${btn} ${btnGhost}`} onClick={() => go("cart")}>
              Open Cart ({cartIds.length})
            </button>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <div
                key={p.id}
                className={`${glassCard} ${glassCardHover} p-4 overflow-hidden hover:ring-2 hover:ring-pink-500/30`}
              >
                <div className="relative">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-48 object-cover rounded-2xl"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <div className="inline-flex items-center gap-2">
                      {p.premium ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-yellow-400/20 border border-yellow-400/30 text-yellow-200">
                          Premium
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full bg-white/10 border border-white/15 text-white/70">
                          Standard
                        </span>
                      )}
                      <span className="text-xs px-2 py-1 rounded-full bg-white/10 border border-white/15 text-white/70">
                        New
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-white font-extrabold text-xl">
                    {p.name}
                  </div>
                  <div className="text-white/65 text-sm mt-1">{p.desc}</div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-white font-extrabold text-lg">
                      {formatMoney(p.price)}
                    </div>
                    <button
                      className={`${btn} ${btnPrimary}`}
                      onClick={() => addToCart(p.id)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <div className={`${glassCard} p-6`}>
              <div className="text-white font-bold text-lg">
                Tip (for class vibe)
              </div>
              <p className="text-white/65 mt-2">
                Admin password is <b>admin123</b>. Add your own products with
                image upload and premium toggle.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function Cart() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                Cart
              </h2>
              <p className="text-white/65 mt-2">
                Items saved in LocalStorage. Remove / clear anytime.
              </p>
            </div>

            <div className="flex gap-3">
              <button className={`${btn} ${btnGhost}`} onClick={() => go("products")}>
                Continue Shopping
              </button>
              <button
                className={`${btn} ${btnGhost}`}
                onClick={() => {
                  if (cartIds.length === 0) return;
                  if (confirm("Clear entire cart?")) clearCart();
                }}
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-8 grid lg:grid-cols-[1.4fr_0.6fr] gap-6">
            <div className={`${glassCard} p-4`}>
              {cartItems.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-white font-extrabold text-2xl">
                    Cart is empty
                  </div>
                  <div className="text-white/60 mt-2">
                    Add products to see them here.
                  </div>
                  <button
                    className={`${btn} ${btnPrimary} mt-5`}
                    onClick={() => go("products")}
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item, index) => (
                    <div
                      key={`${item.id}_${index}`}
                      className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/10"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <div className="text-white font-semibold">
                          {item.name}
                        </div>
                        <div className="text-white/60 text-sm">
                          {formatMoney(item.price)}
                        </div>
                      </div>
                      <button
                        className={`${btn} bg-red-500/20 border border-red-400/20 text-red-200 hover:bg-red-500/25`}
                        onClick={() => removeFromCart(index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`${glassCard} p-5 h-fit`}>
              <div className="text-white font-bold text-lg">Summary</div>

              <div className="mt-4 space-y-2 text-white/70 text-sm">
                <div className="flex justify-between">
                  <span>Items</span>
                  <span>{cartItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>Included</span>
                </div>
              </div>

              <div className="mt-5 flex justify-between items-center">
                <div className="text-white/70">Total</div>
                <div className="text-white font-extrabold text-2xl">
                  {formatMoney(cartTotal)}
                </div>
              </div>

              <button
                className={`${btn} ${btnPrimary} w-full mt-5`}
                onClick={() => {
                  if (!userLogged) {
                    alert("Please login first.");
                    go("user-login");
                    return;
                  }
                  if (cartItems.length === 0) return;
                  alert("Checkout demo done ✅ (LocalStorage project)");
                  clearCart();
                  go("home");
                }}
              >
                Checkout
              </button>

              {!userLogged ? (
                <div className="mt-4 text-white/60 text-sm">
                  You must login to checkout.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    );
  }

  function About() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className={`${glassCard} p-8 md:p-12`}>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">
              About BrandedShop
            </h2>
            <p className="text-white/65 mt-4 text-base md:text-lg leading-relaxed">
              This project is built for students who want a **high class**
              ecommerce UI in Next.js without database and without extra
              packages. Everything is saved in LocalStorage, and the whole site
              runs in a single file while feeling like separate pages.
            </p>

            <div className="mt-8 grid md:grid-cols-3 gap-5">
              {[
                {
                  title: "Single Page SPA",
                  desc: "All sections in one file, but it feels like multiple pages.",
                },
                {
                  title: "Admin Dashboard",
                  desc: "Add / delete products and upload images instantly.",
                },
                {
                  title: "Premium Design",
                  desc: "Dark branded background + RGB glow + glass cards.",
                },
              ].map((x) => (
                <div key={x.title} className={`${glassCard} ${glassCardHover} p-6`}>
                  <div className="text-white font-bold text-lg">{x.title}</div>
                  <div className="text-white/65 mt-2">{x.desc}</div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <button className={`${btn} ${btnPrimary}`} onClick={() => go("products")}>
                Explore Products
              </button>
              <button className={`${btn} ${btnGhost}`} onClick={() => go("contact")}>
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function Testimonials() {
    const reviews = [
      {
        name: "Ahsan",
        role: "Student",
        text: "Bhai ye website dekh ke lagta hai paid template hai. Smooth aur premium.",
      },
      {
        name: "Zain",
        role: "Frontend Dev",
        text: "Admin dashboard + LocalStorage sync is 🔥. Glass UI next level.",
      },
      {
        name: "Hira",
        role: "Designer",
        text: "RGB background + layout is super clean. Boring bilkul nahi.",
      },
    ];

    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                Testimonials
              </h2>
              <p className="text-white/65 mt-2">
                Reviews section to make the site feel real.
              </p>
            </div>
            <button className={`${btn} ${btnGhost}`} onClick={() => go("contact")}>
              Send Feedback
            </button>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div key={r.name} className={`${glassCard} ${glassCardHover} p-6`}>
                <div className="text-white font-bold text-lg">{r.name}</div>
                <div className="text-white/55 text-sm">{r.role}</div>
                <p className="text-white/70 mt-3 leading-relaxed">“{r.text}”</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  function Contact() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className={`${glassCard} p-8 md:p-12`}>
            <div className="grid md:grid-cols-2 gap-10 items-start">
              <div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                  Contact Us
                </h2>
                <p className="text-white/65 mt-4 leading-relaxed">
                  This is a branded contact form. It doesn’t send emails (no
                  backend), but it gives the site a real professional feel.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-white font-semibold">Email</div>
                    <div className="text-white/60 text-sm">
                      support@brandedshop.demo
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-white font-semibold">Location</div>
                    <div className="text-white/60 text-sm">
                      Pakistan • Remote Friendly
                    </div>
                  </div>
                </div>
              </div>

              <form
                className={`${glassCard} p-6`}
                onSubmit={(e) => {
                  e.preventDefault();
                  alert("Message sent (demo) ✅");
                }}
              >
                <div className="text-white font-bold text-lg">Send Message</div>
                <div className="mt-4 space-y-3">
                  <input className={input} placeholder="Your Name" />
                  <input className={input} placeholder="Your Email" />
                  <textarea
                    className={`${input} min-h-[120px]`}
                    placeholder="Write your message..."
                  />
                  <button className={`${btn} ${btnPrimary} w-full`} type="submit">
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function UserLogin() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div className={`${glassCard} p-8`}>
              <h2 className="text-3xl font-extrabold text-white">User Login</h2>
              <p className="text-white/65 mt-3">
                Login required to add items into cart.
              </p>

              <div className="mt-6 space-y-3">
                <input
                  className={input}
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="Email"
                />
                <input
                  className={input}
                  type="password"
                  value={uPass}
                  onChange={(e) => setUPass(e.target.value)}
                  placeholder="Password"
                />
                <button className={`${btn} ${btnPrimary} w-full`} onClick={userLogin}>
                  Login
                </button>

                <button
                  className={`${btn} ${btnGhost} w-full`}
                  onClick={() => go("user-register")}
                >
                  Create New Account
                </button>
              </div>
            </div>

            <div className={`${glassCard} p-8`}>
              <div className="text-white font-bold text-xl">
                Demo Notes
              </div>
              <div className="text-white/65 mt-3 leading-relaxed">
                This project uses <b>LocalStorage</b> for authentication demo.
                In real projects you should use backend auth.
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-white font-semibold">Quick Tip</div>
                <div className="text-white/60 text-sm mt-1">
                  Register any email/password then login.
                </div>
              </div>

              <button className={`${btn} ${btnGhost} mt-6`} onClick={() => go("home")}>
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function UserRegister() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div className={`${glassCard} p-8`}>
              <h2 className="text-3xl font-extrabold text-white">
                Create Account
              </h2>
              <p className="text-white/65 mt-3">
                Register then login to use cart.
              </p>

              <div className="mt-6 space-y-3">
                <input
                  className={input}
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="Email"
                />
                <input
                  className={input}
                  type="password"
                  value={uPass}
                  onChange={(e) => setUPass(e.target.value)}
                  placeholder="Password (min 4 chars)"
                />
                <button
                  className={`${btn} ${btnPrimary} w-full`}
                  onClick={userRegister}
                >
                  Register
                </button>

                <button
                  className={`${btn} ${btnGhost} w-full`}
                  onClick={() => go("user-login")}
                >
                  Already have account? Login
                </button>
              </div>
            </div>

            <div className={`${glassCard} p-8`}>
              <div className="text-white font-bold text-xl">Security Note</div>
              <div className="text-white/65 mt-3 leading-relaxed">
                This is only a UI demo. Passwords are stored in LocalStorage
                which is not secure. For real ecommerce, use database + backend.
              </div>

              <button className={`${btn} ${btnGhost} mt-6`} onClick={() => go("home")}>
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function AdminLogin() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div className={`${glassCard} p-8`}>
              <h2 className="text-3xl font-extrabold text-white">
                Admin Login
              </h2>
              <p className="text-white/65 mt-3">
                Login to access dashboard and manage products.
              </p>

              <div className="mt-6 space-y-3">
                <input
                  className={input}
                  type="password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  placeholder="Admin Password"
                />
                <button className={`${btn} ${btnPrimary} w-full`} onClick={adminLogin}>
                  Login
                </button>

                <button className={`${btn} ${btnGhost} w-full`} onClick={() => go("home")}>
                  Back
                </button>
              </div>
            </div>

            <div className={`${glassCard} p-8`}>
              <div className="text-white font-bold text-xl">Demo Password</div>
              <div className="mt-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-white font-semibold">admin123</div>
                <div className="text-white/60 text-sm mt-1">
                  (Only for demo project)
                </div>
              </div>

              <div className="text-white/65 mt-5 leading-relaxed">
                Admin can add products, upload images, toggle premium, and delete
                products. Everything syncs in LocalStorage.
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  function Dashboard() {
    return (
      <section className="pt-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                Admin Dashboard
              </h2>
              <p className="text-white/65 mt-2">
                Add / delete products • Upload image • Toggle premium
              </p>
            </div>

            <button className={`${btn} ${btnGhost}`} onClick={adminLogout}>
              Logout Admin
            </button>
          </div>

          <div className="mt-8 grid lg:grid-cols-[0.7fr_1.3fr] gap-6">
            {/* Add Product */}
            <div className={`${glassCard} p-6`}>
              <div className="text-white font-bold text-lg">Add Product</div>

              <div className="mt-4 space-y-3">
                <input
                  className={input}
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Product name"
                />
                <input
                  className={input}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Short description"
                />
                <input
                  className={input}
                  type="number"
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  placeholder="Price"
                />

                <div className="flex items-center justify-between gap-3">
                  <label className="text-white/70 text-sm flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={pPremium}
                      onChange={(e) => setPPremium(e.target.checked)}
                    />
                    Premium
                  </label>

                  <button
                    className={`${btn} ${btnGhost}`}
                    onClick={resetAdminForm}
                    type="button"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="block w-full text-white/70 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/15"
                  />
                  <div className="text-white/50 text-xs">
                    Image should be under 2MB.
                  </div>
                </div>

                {pImage ? (
                  <img
                    src={pImage}
                    alt="preview"
                    className="w-full h-40 object-cover rounded-2xl border border-white/10"
                  />
                ) : (
                  <div className="w-full h-40 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center text-white/40">
                    Image preview
                  </div>
                )}

                <button
                  className={`${btn} ${btnPrimary} w-full`}
                  onClick={adminAddProduct}
                >
                  Add Product
                </button>
              </div>
            </div>

            {/* Products list */}
            <div className={`${glassCard} p-6`}>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="text-white font-bold text-lg">
                  Manage Products ({products.length})
                </div>
                <button className={`${btn} ${btnGhost}`} onClick={() => go("products")}>
                  View as User
                </button>
              </div>

              <div className="mt-5 grid sm:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-40 object-cover rounded-2xl"
                    />
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-white font-extrabold">
                          {p.name}
                        </div>
                        <div className="text-white/60 text-sm mt-1">
                          {p.desc}
                        </div>
                        <div className="text-white font-bold mt-2">
                          {formatMoney(p.price)}
                        </div>
                      </div>

                      <div className="text-right">
                        {p.premium ? (
                          <div className="text-xs px-2 py-1 rounded-full bg-yellow-400/20 border border-yellow-400/30 text-yellow-200 inline-block">
                            Premium
                          </div>
                        ) : (
                          <div className="text-xs px-2 py-1 rounded-full bg-white/10 border border-white/15 text-white/70 inline-block">
                            Standard
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      className={`${btn} bg-red-500/20 border border-red-400/20 text-red-200 hover:bg-red-500/25 w-full mt-4`}
                      onClick={() => adminDeleteProduct(p.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 text-white/50 text-xs">
                Note: Deleting product also removes it from cart automatically.
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div className="min-h-screen text-white relative overflow-hidden font-sans">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-[#05070f] via-[#070b1a] to-[#090a14]" />

        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-pink-500/25 blur-[120px] animate-pulse" />
        <div className="absolute top-40 -right-40 h-[520px] w-[520px] rounded-full bg-cyan-500/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 left-1/3 h-[520px] w-[520px] rounded-full bg-purple-500/20 blur-[120px] animate-pulse" />

        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,#ffffff_1px,transparent_0)] [background-size:18px_18px]" />
      </div>

      <Navbar />

      {/* Spacer for navbar */}
      <div className="h-16" />

      {view === "home" && <Home />}
      {view === "products" && <Products />}
      {view === "cart" && <Cart />}
      {view === "about" && <About />}
      {view === "testimonials" && <Testimonials />}
      {view === "contact" && <Contact />}
      {view === "user-login" && <UserLogin />}
      {view === "user-register" && <UserRegister />}
      {view === "admin" && <AdminLogin />}
      {view === "dashboard" && adminLogged && <Dashboard />}

      <Footer />
    </div>
  );
}