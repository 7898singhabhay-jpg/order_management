"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createCategory, createMenuItem, fetchMenu } from "@/lib/api";

export default function AdminMenuPage() {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId") || "main";
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemPrice, setItemPrice] = useState(0);
  const [itemVeg, setItemVeg] = useState(true);
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [message, setMessage] = useState("");

  const loadMenu = async () => {
    try {
      const response = await fetchMenu(branchId);
      setCategories(response.data.categories || []);
      setItemCategoryId(response.data.categories?.[0]?.id || "");
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadMenu();
  }, [branchId]);

  const handleCreateCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await createCategory(branchId, { name: categoryName, description: categoryDescription });
      setMessage("Category created successfully.");
      setCategoryName("");
      setCategoryDescription("");
      await loadMenu();
    } catch (error) {
      setMessage("Unable to create category.");
    }
  };

  const handleCreateItem = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await createMenuItem(branchId, {
        categoryId: itemCategoryId,
        name: itemName,
        description: itemDescription,
        price: itemPrice,
        isVeg: itemVeg,
        available: true,
      });
      setMessage("Menu item created successfully.");
      setItemName("");
      setItemDescription("");
      setItemPrice(0);
      await loadMenu();
    } catch (error) {
      setMessage("Unable to create menu item.");
    }
  };

  return (
    <main className="container py-12">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Menu management</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Admin menu builder</h1>
            <p className="mt-2 text-slate-400">Create categories, upload items and manage availability for your branch.</p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-2">
          <section className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <h2 className="text-xl font-semibold text-white">New category</h2>
            <form onSubmit={handleCreateCategory} className="mt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Category name</label>
                <input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} className="w-full" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Description</label>
                <input value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} className="w-full" />
              </div>
              <button type="submit" className="rounded-full bg-srot-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                Save category
              </button>
            </form>
          </section>

          <section className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <h2 className="text-xl font-semibold text-white">New menu item</h2>
            <form onSubmit={handleCreateItem} className="mt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Category</label>
                <select value={itemCategoryId} onChange={(event) => setItemCategoryId(event.target.value)} className="w-full">
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Item name</label>
                <input value={itemName} onChange={(event) => setItemName(event.target.value)} className="w-full" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Description</label>
                <textarea value={itemDescription} onChange={(event) => setItemDescription(event.target.value)} className="w-full resize-none" rows={3} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm text-slate-300">Price</label>
                  <input type="number" min="0" value={itemPrice} onChange={(event) => setItemPrice(Number(event.target.value))} className="w-full" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-slate-300">Type</label>
                  <select value={itemVeg ? "veg" : "nonveg"} onChange={(event) => setItemVeg(event.target.value === "veg")} className="w-full">
                    <option value="veg">Veg</option>
                    <option value="nonveg">Non-Veg</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="rounded-full bg-srot-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                Add menu item
              </button>
            </form>
          </section>
        </div>

        {message ? <p className="mt-6 text-slate-200">{message}</p> : null}

        <div className="mt-10 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
          <h2 className="text-xl font-semibold text-white">Menu catalog</h2>
          <div className="mt-6 space-y-5">
            {categories.map((category) => (
              <div key={category.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{category.name}</h3>
                    <p className="text-sm text-slate-500">{category.description}</p>
                  </div>
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">{category.items.length} items</span>
                </div>
                <div className="mt-4 grid gap-3">
                  {category.items.map((item: any) => (
                    <div key={item.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-sm text-slate-500">₹{item.price.toFixed(0)} · {item.isVeg ? "Veg" : "Non-Veg"}</p>
                        </div>
                        <span className="text-sm text-slate-400">{item.available ? "Available" : "Disabled"}</span>
                      </div>
                      <p className="mt-3 text-sm text-slate-400">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
