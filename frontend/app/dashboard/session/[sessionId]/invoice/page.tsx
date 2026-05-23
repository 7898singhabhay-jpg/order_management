"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchInvoice } from "@/lib/api";

export default function InvoicePrintPage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInvoice() {
      try {
        const response = await fetchInvoice(params.sessionId);
        setInvoice(response.data.invoice);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadInvoice();
  }, [params.sessionId]);

  if (loading) {
    return (
      <main className="container py-12">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-10 text-center text-slate-400">Loading invoice...</div>
      </main>
    );
  }

  if (!invoice) {
    return (
      <main className="container py-12">
        <div className="rounded-[2rem] border border-rose-700 bg-rose-950/20 p-10 text-center text-rose-300">Invoice not available.</div>
      </main>
    );
  }

  const totalItems = invoice.session.orders.flatMap((order: any) => order.orderItems);

  return (
    <main className="container py-12">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-slate-800 bg-slate-950/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Invoice</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">SROT Billing Receipt</h1>
            <p className="mt-2 text-slate-400">{invoice.session.customerName} · Table {invoice.session.table.number}</p>
          </div>
          <button onClick={() => window.print()} className="rounded-full bg-srot-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
            Print invoice
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <p className="text-sm text-slate-500">Invoice ID</p>
            <p className="mt-2 text-lg font-semibold text-white">{invoice.id}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <p className="text-sm text-slate-500">Payment method</p>
            <p className="mt-2 text-lg font-semibold text-white">{invoice.method}</p>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 p-5">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Order summary</p>
          </div>
          <div className="space-y-4 p-5">
            {invoice.session.orders.map((order: any) => (
              <div key={order.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-slate-400">Order {order.id.slice(-6)}</p>
                  <p className="text-sm text-slate-400">₹{order.totalAmount.toFixed(2)}</p>
                </div>
                <div className="mt-3 space-y-2">
                  {order.orderItems.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 text-slate-300">
                      <p>{item.menuItem.name} × {item.quantity}</p>
                      <p>₹{(item.quantity * item.unitPrice).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex items-center justify-between text-slate-400">
            <span>Total Items</span>
            <span>{totalItems.length}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-slate-400">
            <span>Subtotal</span>
            <span>₹{invoice.amount.toFixed(2)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-slate-400">
            <span>Tax</span>
            <span>₹{invoice.taxAmount.toFixed(2)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-slate-400">
            <span>Discount</span>
            <span>₹{invoice.discount.toFixed(2)}</span>
          </div>
          <div className="mt-4 border-t border-slate-800 pt-4 text-white">
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Grand Total</span>
              <span>₹{invoice.finalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-right">
          <button onClick={() => router.back()} className="rounded-full border border-slate-700 px-6 py-3 text-sm text-slate-100 transition hover:bg-slate-800/80">
            Back to session
          </button>
        </div>
      </div>
    </main>
  );
}
