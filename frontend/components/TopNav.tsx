import Link from "next/link";

export default function TopNav() {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="container flex flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-[0.2em] text-white">SROT</Link>
        <nav className="flex flex-wrap gap-3 text-sm text-slate-300">
          <Link href="/qr?tenantId=demo&branchId=main&tableNumber=1" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Customer QR</Link>
          <Link href="/menu?sessionId=demo" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Menu</Link>
          <Link href="/dashboard" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Dashboard</Link>
          <Link href="/dashboard/active-tables" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Active Tables</Link>
          <Link href="/admin/menu" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Menu admin</Link>
          <Link href="/admin/tables" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Tables admin</Link>
          <Link href="/login" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Login</Link>
          <Link href="/admin" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">Admin</Link>
          <Link href="/admin/qr" className="rounded-full border border-slate-700 px-4 py-2 transition hover:bg-slate-800/80">QR Generator</Link>
        </nav>
      </div>
    </header>
  );
}
