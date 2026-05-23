"use client";

import { useState } from "react";
import api from "@/lib/api";

export default function AdminQrPage() {
  const [tenantId, setTenantId] = useState("demo");
  const [branchId, setBranchId] = useState("main");
  const [tableNumber, setTableNumber] = useState("1");
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [link, setLink] = useState<string>("");

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await api.get(`/qr/generate?tenantId=${tenantId}&branchId=${branchId}&tableNumber=${tableNumber}`);
      setQrSvg(response.data.svg);
      setLink(response.data.url);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="container py-12">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">QR management</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Generate printable QR codes</h1>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Tenant ID</label>
            <input value={tenantId} onChange={(event) => setTenantId(event.target.value)} className="w-full" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Branch ID</label>
            <input value={branchId} onChange={(event) => setBranchId(event.target.value)} className="w-full" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Table number</label>
            <input value={tableNumber} onChange={(event) => setTableNumber(event.target.value)} className="w-full" />
          </div>

          <div className="sm:col-span-3">
            <button type="submit" className="rounded-full bg-srot-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
              Generate QR
            </button>
          </div>
        </form>

        {link ? (
          <div className="mt-8 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <p className="text-sm text-slate-400">QR destination</p>
            <p className="mt-2 break-all text-slate-200">{link}</p>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-4" dangerouslySetInnerHTML={{ __html: qrSvg || "" }} />
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-4">
                <p className="text-sm text-slate-400">Copy and paste this link into printable assets.</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
