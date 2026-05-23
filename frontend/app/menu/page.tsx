"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchMenu, createOrder, fetchSession } from "@/lib/api";

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  isVeg: boolean;
}

export default function MenuPage() {
  const searchParams = useSearchParams();
  const querySessionId = searchParams.get("sessionId") || "";
  const [categories, setCategories] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [session, setSession] = useState<any>(null);
  const [status, setStatus] = useState<string>("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      let activeSessionId = querySessionId;

      if (!activeSessionId) {
        const stored = localStorage.getItem("srot-session");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.sessionId) {
            activeSessionId = parsed.sessionId;
          }
        }
      }

      if (!activeSessionId) {
        setError("No active session found. Please scan the QR code again.");
        setLoading(false);
        return;
      }

      try {
        const fetched = await fetchSession(activeSessionId);
        setSession(fetched.data.session);
        localStorage.setItem("srot-session", JSON.stringify({ sessionId: fetched.data.session.id, branchId: fetched.data.session.branchId }));
        const branchId = fetched.data.session.branchId;
        const menu = await fetchMenu(branchId);
        setCategories(menu.data.categories);
      } catch (error) {
        console.error(error);
        setError("Unable to load session or menu. Please return to the QR landing page.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [querySessionId]);

  const filtered = useMemo(() => {
    if (!query) return categories;
    return categories.map((category) => ({
      ...category,
      items: category.items.filter((item: MenuItem) => item.name.toLowerCase().includes(query.toLowerCase())),
    })).filter((category) => category.items.length > 0);
  }, [categories, query]);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry);
      }
      return [...prev, { ...item, quantity: 1, note: "" }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => prev.flatMap((entry) => {
      if (entry.id !== id) return [entry];
      const nextQuantity = entry.quantity + delta;
      if (nextQuantity <= 0) return [];
      return [{ ...entry, quantity: nextQuantity }];
    }));
  };

  const handleConfirm = async () => {
    if (!session) return;
    setStatus("Placing order...");
    try {
      const payload = {
        sessionId: session.id,
        items: cart.map((item) => ({ menuItemId: item.id, quantity: item.quantity, note: item.note })),
      };
      await createOrder(payload);
      setCart([]);
      setStatus("🎉 Order Successfully Done. You can continue ordering from this session.");
    } catch (error) {
      console.error(error);
      setStatus("Could not confirm order.");
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  if (loading) {
    return (
      <main className="container py-12">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-10 text-center text-slate-400">Loading your menu session...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container py-12">
        <div className="rounded-[2rem] border border-rose-700 bg-rose-950/20 p-10 text-center text-rose-300">
          <p>{error}</p>
          <a href="/" className="mt-6 inline-flex rounded-full border border-slate-700 bg-slate-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
            Return to home
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-12">
      <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Live ordering</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Menu for Table {session?.table?.number ?? "—"}</h1>
            <p className="mt-4 text-slate-400">Browse categories, add items to your cart and place multiple orders during one session.</p>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
            <label className="text-sm text-slate-300">Search menu</label>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes, drinks, snacks" className="mt-3 w-full" />
          </div>

          {filtered.map((category) => (
            <div key={category.id} className="space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">{category.name}</h2>
                  <p className="text-sm text-slate-500">{category.description}</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">{category.items.length} items</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {category.items.map((item: any) => (
                  <div key={item.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${item.isVeg ? "bg-emerald-500" : "bg-rose-500"} text-xs font-semibold text-white`}>
                        {item.isVeg ? "VEG" : "NON"}
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                        <p className="text-sm text-slate-500">₹{item.price.toFixed(0)}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-400">{item.description}</p>
                    <div className="mt-6 flex items-center justify-between gap-4">
                      <button type="button" onClick={() => addToCart(item)} className="rounded-full bg-srot-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                        Add to cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
            <h2 className="text-xl font-semibold text-white">Current cart</h2>
            <p className="mt-2 text-sm text-slate-400">Multiple orders attach to this session until reception closes it.</p>
            <div className="mt-6 space-y-4">
              {cart.length === 0 ? (
                <p className="text-slate-500">Add items to the cart to confirm your order.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-white">{item.name}</h3>
                        <p className="mt-1 text-sm text-slate-500">₹{item.price.toFixed(0)} x {item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => updateQuantity(item.id, -1)} className="rounded-full border border-slate-700 px-3 py-2 text-slate-300">-</button>
                        <span className="text-sm text-slate-100">{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, 1)} className="rounded-full border border-slate-700 px-3 py-2 text-slate-300">+</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-6 space-y-3 rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
              <div className="flex items-center justify-between text-slate-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Tax (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-white">
                <span className="font-semibold">Total</span>
                <span className="font-semibold">₹{total.toFixed(2)}</span>
              </div>
            </div>
            <button disabled={cart.length === 0} onClick={handleConfirm} className="mt-4 w-full rounded-full bg-srot-400 px-5 py-4 text-sm font-semibold text-slate-950 transition hover:bg-srot-300 disabled:cursor-not-allowed disabled:opacity-60">
              Confirm Order
            </button>
            {status ? <p className="mt-4 text-sm text-slate-200">{status}</p> : null}
          </div>
        </aside>
      </div>
    </main>
  );
}
