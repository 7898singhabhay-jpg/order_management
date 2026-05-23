"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createTable, fetchTables } from "@/lib/api";

export default function AdminTablesPage() {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId") || "main";
  const [tables, setTables] = useState<any[]>([]);
  const [number, setNumber] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const loadTables = async () => {
    try {
      const response = await fetchTables(branchId);
      setTables(response.data.tables || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadTables();
  }, [branchId]);

  const handleCreateTable = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await createTable(branchId, { number, description });
      setMessage("Table added successfully.");
      setNumber("");
      setDescription("");
      await loadTables();
    } catch (error) {
      console.error(error);
      setMessage("Unable to add table.");
    }
  };

  return (
    <main className="container py-12">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Table mapping</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Admin table management</h1>
            <p className="mt-2 text-slate-400">Create and view tables for branch {branchId}.</p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-2">
          <section className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <h2 className="text-xl font-semibold text-white">New table</h2>
            <form onSubmit={handleCreateTable} className="mt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Table number</label>
                <input value={number} onChange={(event) => setNumber(event.target.value)} className="w-full" placeholder="e.g. 12" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Description</label>
                <input value={description} onChange={(event) => setDescription(event.target.value)} className="w-full" placeholder="Near window, private" />
              </div>
              <button type="submit" className="rounded-full bg-srot-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                Add table
              </button>
            </form>
          </section>

          <section className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <h2 className="text-xl font-semibold text-white">Table roster</h2>
            <div className="mt-6 space-y-4">
              {tables.length === 0 ? (
                <p className="text-slate-500">No tables created yet.</p>
              ) : (
                tables.map((table) => (
                  <div key={table.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-white">Table {table.number}</p>
                        <p className="text-sm text-slate-400">{table.description || "No description"}</p>
                      </div>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">{table.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {message ? <p className="mt-6 text-slate-200">{message}</p> : null}
      </div>
    </main>
  );
}
