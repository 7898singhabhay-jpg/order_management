"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createInvoice, fetchInvoice, fetchSession } from "@/lib/api";

const paymentMethods = ["CASH", "CARD", "UPI"];

export default function SessionPage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const { sessionId } = params;
  const [session, setSession] = useState<any>(null);
  const [invoice, setInvoice] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [discount, setDiscount] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const response = await fetchSession(sessionId);
        setSession(response.data.session);
        const invoiceResponse = await fetchInvoice(sessionId);
        setInvoice(invoiceResponse.data.invoice);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, [sessionId]);

  const orderItems = useMemo(() => {
    if (!session) return [];
    return session.orders.flatMap((order: any) => order.orderItems.map((item: any) => ({
      id: item.id,
      name: item.menuItem.name,
      quantity: item.quantity,
      price: item.unitPrice,
      orderId: order.id,
    })));
  }, [session]);

  const subtotal = session?.orders?.reduce((sum: number, order: any) => sum + order.totalAmount, 0) || 0;
  const tax = session?.orders?.reduce((sum: number, order: any) => sum + order.taxAmount, 0) || 0;
  const finalAmount = Number((subtotal - discount).toFixed(2));

  const handleCloseSession = async () => {
    setStatus("Closing session...");
    try {
      const response = await createInvoice({ sessionId, paymentMethod, discount });
      setInvoice(response.data.invoice);
      setStatus("Session closed and invoice created.");
    } catch (error) {
      console.error(error);
      setStatus("Unable to close session. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="container py-12">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-10 text-center text-slate-400">Loading session details...</div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="container py-12">
        <div className="rounded-[2rem] border border-rose-700 bg-rose-950/20 p-10 text-center text-rose-300">Session not found.</div>
      </main>
    );
  }

  return (
    <main className="container py-12">
      <div className="grid gap-10 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Session</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Table {session.table.number}</h1>
              <p className="mt-2 text-slate-400">{session.customerName} · {session.mobileNumber}</p>
            </div>
            <span className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">{session.status}</span>
          </div>

          <div className="mt-10 space-y-6">
            <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
              <h2 className="text-xl font-semibold text-white">Order timeline</h2>
              <div className="mt-4 space-y-4">
                {session.orders.map((order: any) => (
                  <div key={order.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-slate-500">Order {order.id.slice(-6)}</p>
                        <p className="text-lg font-semibold text-white">{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-300">{order.status}</span>
                    </div>
                    <div className="mt-4 grid gap-3">
                      {order.orderItems.map((item: any) => (
                        <div key={item.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3">
                          <div className="flex items-center justify-between text-slate-300">
                            <p>{item.menuItem.name} × {item.quantity}</p>
                            <p>₹{(item.unitPrice * item.quantity).toFixed(2)}</p>
                          </div>
                          {item.note ? <p className="mt-2 text-sm text-slate-500">Note: {item.note}</p> : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <aside className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
          <div className="space-y-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Billing</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">Final invoice</h2>
            </div>

            <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-5">
              <div className="flex items-center justify-between text-slate-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-slate-400">
                <span>Tax total</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-slate-400">
                <span>Discount</span>
                <span>₹{discount.toFixed(2)}</span>
              </div>
              <div className="mt-4 border-t border-slate-800 pt-4 text-white">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>₹{finalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {session.status === "ACTIVE" ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-slate-300">Payment method</label>
                  <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="w-full">
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-slate-300">Discount</label>
                  <input type="number" min={0} value={discount} onChange={(event) => setDiscount(Number(event.target.value))} className="w-full" />
                </div>
                <button onClick={handleCloseSession} className="w-full rounded-full bg-srot-400 px-5 py-4 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                  Close Session and Generate Invoice
                </button>
                {status ? <p className="text-sm text-slate-200">{status}</p> : null}
              </div>
            ) : (
              <div className="rounded-[2rem] border border-emerald-700 bg-emerald-950/20 p-5 text-slate-100">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-300">Session closed</p>
                {invoice ? (
                  <div className="mt-4 space-y-3 text-slate-200">
                    <p>Invoice ID: {invoice.id}</p>
                    <p>Paid by: {invoice.method}</p>
                    <p>Total paid: ₹{invoice.finalAmount.toFixed(2)}</p>
                    <p>Issued at: {new Date(invoice.issuedAt).toLocaleString()}</p>
                    <Link href={`/dashboard/session/${sessionId}/invoice`} className="inline-flex rounded-full bg-srot-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                      View printable invoice
                    </Link>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Invoice details unavailable.</p>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
