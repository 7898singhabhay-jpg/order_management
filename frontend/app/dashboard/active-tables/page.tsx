"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fetchActiveSessions } from "@/lib/api";

export default function ActiveTablesPage() {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId") || "main";
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSessions() {
      try {
        const response = await fetchActiveSessions(branchId);
        setSessions(response.data.sessions || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load active tables.");
      } finally {
        setLoading(false);
      }
    }
    loadSessions();
  }, [branchId]);

  const runningBill = (session: any) => {
    return session.orders?.reduce((sum: number, order: any) => sum + order.totalAmount, 0) || 0;
  };

  return (
    <main className="container py-12">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Active tables</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Live customer sessions</h1>
            <p className="mt-2 text-slate-400">Branch {branchId}: see all occupied tables and current billing totals.</p>
          </div>
        </div>

        {loading ? (
          <div className="mt-10 rounded-[2rem] border border-dashed border-slate-700 bg-slate-950/80 p-10 text-center text-slate-500">Loading active sessions...</div>
        ) : error ? (
          <div className="mt-10 rounded-[2rem] border border-rose-700 bg-rose-950/20 p-10 text-center text-rose-300">{error}</div>
        ) : sessions.length === 0 ? (
          <div className="mt-10 rounded-[2rem] border border-dashed border-slate-700 bg-slate-950/80 p-10 text-center text-slate-500">No active sessions at this branch.</div>
        ) : (
          <div className="mt-10 grid gap-6 xl:grid-cols-3">
            {sessions.map((session) => (
              <div key={session.id} className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-500">Table {session.table.number}</p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">{session.customerName}</h2>
                  </div>
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-300">{session.status}</span>
                </div>
                <div className="mt-6 space-y-3 text-slate-400">
                  <p>Mobile: {session.mobileNumber}</p>
                  <p>Orders: {session.orders.length}</p>
                  <p>Bill: ₹{runningBill(session).toFixed(2)}</p>
                  <p>Active for: {Math.max(0, Math.floor((Date.now() - new Date(session.activeAt).getTime()) / 60000))} min</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/dashboard/session/${session.id}`} className="rounded-full bg-srot-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                    View session
                  </Link>
                  <button className="rounded-full border border-slate-700 px-4 py-3 text-sm text-slate-300">Billing pending</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
