"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSession } from "@/lib/api";

export default function QrPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tenantId = searchParams.get("tenantId") || "demo";
  const branchId = searchParams.get("branchId") || "main";
  const tableNumber = searchParams.get("tableNumber") || "";

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const session = localStorage.getItem("srot-session");
      if (session) {
        const parsed = JSON.parse(session);
        if (parsed.sessionId && parsed.branchId === branchId) {
          router.push(`/menu?sessionId=${parsed.sessionId}`);
        }
      }
    }
  }, [branchId, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!name || !mobile || !tableNumber) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      const response = await createSession({ tenantId, branchId, tableNumber, customerName: name, mobileNumber: mobile });
      const { session } = response.data;
      localStorage.setItem("srot-session", JSON.stringify({ sessionId: session.id, branchId }));
      router.push(`/menu?sessionId=${session.id}`);
    } catch (err) {
      setError("Unable to start session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container py-12">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Welcome to SROT</p>
          <h1 className="text-4xl font-semibold text-white">Start your order</h1>
          <p className="text-slate-400">Scan the QR, enter your details, and order from your table instantly.</p>
        </div>

        <div className="mt-10 space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
            <p className="text-slate-300">Restaurant</p>
            <h2 className="text-2xl font-semibold text-white">SROT Hospitality</h2>
            <p className="mt-2 text-slate-400">Table {tableNumber || "—"}</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Your Name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter name" className="w-full" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Mobile Number</label>
              <input value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="Enter mobile" className="w-full" />
            </div>

            <button type="submit" disabled={loading} className="w-full rounded-full bg-srot-400 px-6 py-4 text-base font-semibold text-slate-950 transition hover:bg-srot-300 disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? "Starting session..." : "Click To Make Order"}
            </button>
            {error ? <p className="text-sm text-rose-400">{error}</p> : null}
          </form>
        </div>
      </div>
    </main>
  );
}
