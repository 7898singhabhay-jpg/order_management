"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { fetchDashboardOverview, fetchOrdersByBranch, updateOrderStatus } from "@/lib/api";
import { useSearchParams } from "next/navigation";

const statusLabel = {
  NEW: "New",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready",
  SERVED: "Served",
  REJECTED: "Rejected",
};

const statusActions = {
  NEW: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["PREPARING"],
  PREPARING: ["READY"],
  READY: ["SERVED"],
};

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId") || "main";
  const [overview, setOverview] = useState<any>({ activeOrders: 0, activeSessions: 0, latestOrders: [] });
  const [orders, setOrders] = useState<any[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const overviewRes = await fetchDashboardOverview(branchId);
        setOverview(overviewRes.data);
        const ordersRes = await fetchOrdersByBranch(branchId);
        setOrders(ordersRes.data.orders || []);
      } catch (error) {
        console.error(error);
      }
    }
    load();
  }, [branchId]);

  useEffect(() => {
    const socketClient = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000");
    socketClient.emit("join-branch", branchId);
    socketClient.on("new-order", (payload) => {
      setOrders((prev) => [payload.order, ...prev]);
      setOverview((prev) => ({ ...prev, activeOrders: prev.activeOrders + 1 }));
    });
    setSocket(socketClient);

    return () => {
      socketClient.disconnect();
    };
  }, [branchId]);

  const handleStatusUpdate = async (orderId: string, nextStatus: string) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status: nextStatus } : order)));
    } catch (error) {
      console.error(error);
    }
  };

  const activeTables = Array.from(new Set(orders.map((order) => order.session.tableId))).length;
  const ordersByStatus = orders.reduce((map, order) => {
    const list = map[order.status] || [];
    return { ...map, [order.status]: [...list, order] };
  }, {} as Record<string, any[]>);

  return (
    <main className="container py-12">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Restaurant dashboard</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Live order operations</h1>
            <p className="mt-2 text-slate-400">Branch {branchId} / Realtime kitchen queue.</p>
          </div>
          <div className="rounded-3xl bg-slate-950/80 px-5 py-4 text-sm text-slate-300">Connected to branch room</div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Active orders</p>
            <p className="mt-4 text-4xl font-semibold text-white">{overview.activeOrders}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Active sessions</p>
            <p className="mt-4 text-4xl font-semibold text-white">{overview.activeSessions}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Active tables</p>
            <p className="mt-4 text-4xl font-semibold text-white">{activeTables}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Latest orders</p>
            <p className="mt-4 text-4xl font-semibold text-white">{overview.latestOrders?.length ?? 0}</p>
          </div>
        </div>

        <div className="mt-10 space-y-10">
          {Object.entries(statusLabel).map(([statusKey, label]) => {
            const sectionOrders = ordersByStatus[statusKey] || [];
            return (
              <section key={statusKey} className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-500">{label}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{sectionOrders.length} orders</p>
                  </div>
                  {sectionOrders.length === 0 ? (
                    <span className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">No orders in this stage</span>
                  ) : null}
                </div>
                <div className="mt-6 space-y-5">
                  {sectionOrders.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/80 p-8 text-center text-slate-500">Waiting for new orders.</div>
                  ) : (
                    sectionOrders.map((order) => (
                      <div key={order.id} className="rounded-[2rem] border border-slate-800 bg-slate-900/80 p-5 shadow-inner">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <p className="text-sm text-slate-500">Table {order.session.table?.number} · {order.session.customerName}</p>
                            <h3 className="mt-1 text-xl font-semibold text-white">Order {order.id.slice(-6)}</h3>
                            <p className="mt-1 text-slate-400">Placed at {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                          </div>
                          <div className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">{label}</div>
                        </div>
                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                          <div className="space-y-3">
                            {order.orderItems.map((item: any) => (
                              <div key={item.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                                <div className="flex items-center justify-between gap-4">
                                  <div>
                                    <p className="font-semibold text-white">{item.menuItem.name}</p>
                                    <p className="text-sm text-slate-500">Qty {item.quantity} · ₹{item.unitPrice.toFixed(0)}</p>
                                  </div>
                                  <p className="text-sm text-slate-400">₹{(item.quantity * item.unitPrice).toFixed(2)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Order summary</p>
                            <p className="mt-3 text-lg text-white">Total ₹{order.totalAmount.toFixed(2)}</p>
                            <p className="mt-2 text-sm text-slate-400">Tax ₹{order.taxAmount.toFixed(2)}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {(statusActions[order.status] || []).map((nextStatus) => (
                                <button key={nextStatus} type="button" onClick={() => handleStatusUpdate(order.id, nextStatus)} className="rounded-full bg-srot-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
                                  {nextStatus.toLowerCase().replace("_", " ")}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
