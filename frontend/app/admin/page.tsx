"use client";

import { useEffect, useState } from "react";
import { createTenant, fetchTenants } from "@/lib/api";

interface TenantForm {
  name: string;
  slug: string;
  logoUrl: string;
  address: string;
  phone: string;
  plan: string;
  branchName: string;
  branchLocation: string;
}

const initialForm: TenantForm = {
  name: "",
  slug: "",
  logoUrl: "",
  address: "",
  phone: "",
  plan: "starter",
  branchName: "",
  branchLocation: "",
};

export default function AdminPage() {
  const [form, setForm] = useState(initialForm);
  const [tenants, setTenants] = useState<any[]>([]);
  const [message, setMessage] = useState<string>("");

  const loadTenants = async () => {
    try {
      const response = await fetchTenants();
      setTenants(response.data.tenants || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadTenants();
  }, []);

  const handleChange = (field: keyof TenantForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const payload = {
        name: form.name,
        slug: form.slug,
        logoUrl: form.logoUrl,
        address: form.address,
        phone: form.phone,
        plan: form.plan,
        branchName: form.branchName,
        branchLocation: form.branchLocation,
      };
      await createTenant(payload);
      setMessage("Tenant onboarded successfully.");
      setForm(initialForm);
      await loadTenants();
    } catch (error) {
      console.error(error);
      setMessage("Unable to onboard tenant. See console for details.");
    }
  };

  return (
    <main className="container py-12">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Super admin</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Restaurant onboarding</h1>
          </div>
          <div className="rounded-3xl bg-slate-950/80 px-5 py-4 text-sm text-slate-300">
            Multi-tenant onboarding for SROT customers
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Business name</label>
              <input value={form.name} onChange={(event) => handleChange("name", event.target.value)} placeholder="e.g. Lotus Bistro" className="w-full" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Slug</label>
              <input value={form.slug} onChange={(event) => handleChange("slug", event.target.value)} placeholder="e.g. lotus-bistro" className="w-full" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Phone</label>
              <input value={form.phone} onChange={(event) => handleChange("phone", event.target.value)} placeholder="e.g. +91 98765 43210" className="w-full" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Address</label>
              <textarea value={form.address} onChange={(event) => handleChange("address", event.target.value)} placeholder="Headquarter or branch address" className="w-full resize-none" rows={4} />
            </div>
          </div>

          <div className="space-y-4 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Plan</label>
              <select value={form.plan} onChange={(event) => handleChange("plan", event.target.value)} className="w-full">
                <option value="starter">Starter</option>
                <option value="growth">Growth</option>
                <option value="premium">Premium</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Branch name</label>
              <input value={form.branchName} onChange={(event) => handleChange("branchName", event.target.value)} placeholder="Main branch" className="w-full" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Branch location</label>
              <input value={form.branchLocation} onChange={(event) => handleChange("branchLocation", event.target.value)} placeholder="City, state" className="w-full" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Logo URL</label>
              <input value={form.logoUrl} onChange={(event) => handleChange("logoUrl", event.target.value)} placeholder="https://..." className="w-full" />
            </div>
          </div>

          <div className="lg:col-span-2 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
            <button type="submit" className="rounded-full bg-srot-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-srot-300">
              Create tenant and branch
            </button>
            {message ? <p className="mt-4 text-sm text-slate-300">{message}</p> : null}
          </div>
        </form>

        <div className="mt-10 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6">
          <h2 className="text-xl font-semibold text-white">Existing tenants</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {tenants.map((tenant) => (
              <div key={tenant.id} className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
                <h3 className="text-lg font-semibold text-white">{tenant.name}</h3>
                <p className="mt-2 text-sm text-slate-400">Slug: {tenant.slug}</p>
                <p className="mt-1 text-sm text-slate-400">Plan: {tenant.plan}</p>
                <p className="mt-1 text-sm text-slate-400">Status: {tenant.status}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
