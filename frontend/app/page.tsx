import Link from "next/link";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <main className="container py-12">
      <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-srot-400" />
            SROT — premium hospitality SaaS for QR ordering
          </div>
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Luxury QR ordering for restaurants, hotels and cafes.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-400">
            Enable instant table-side ordering, multiple session workflows, realtime kitchen updates and centralized tenant management with an elegant SaaS platform.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/qr?tenantId=demo&branchId=main&tableNumber=1" className="rounded-full bg-srot-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
              Demo QR landing
            </Link>
            <Link href="/dashboard" className="rounded-full border border-slate-700 px-6 py-3 text-sm text-slate-100 transition hover:bg-slate-800/80">
              Restaurant dashboard
            </Link>
          </div>
        </div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="card p-8">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">SROT</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">QR session flow</h2>
              </div>
              <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm text-slate-300">Live</div>
            </div>
            <div className="mt-8 space-y-5 text-slate-300">
              <p>• Table QR scan</p>
              <p>• Customer session creation</p>
              <p>• Menu browsing with cart and orders</p>
              <p>• Realtime restaurant order management</p>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
