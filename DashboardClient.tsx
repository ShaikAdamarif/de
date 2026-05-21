"use client";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/lib/db";

type Form = { title: string; features: string; price: string; sort_order: number };
const empty: Form = { title: "", features: "", price: "Starting ₹", sort_order: 0 };

export default function DashboardClient({ initial, email }: { initial: Service[]; email: string }) {
  const [services, setServices] = useState<Service[]>(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function startEdit(s: Service) {
    setEditing(s.id);
    setForm({
      title: s.title,
      features: (s.features || []).join("\n"),
      price: s.price,
      sort_order: s.sort_order,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function startNew() {
    setEditing(null);
    setForm(empty);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const payload = {
      title: form.title.trim(),
      features: form.features.split("\n").map((s) => s.trim()).filter(Boolean),
      price: form.price.trim(),
      sort_order: Number(form.sort_order) || 0,
    };
    const url = editing ? `/api/services/${editing}` : "/api/services";
    const method = editing ? "PUT" : "POST";
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (!r.ok) { setMsg("Save failed"); return; }
    const saved = await r.json();
    setServices((prev) => {
      const without = prev.filter((p) => p.id !== saved.id);
      return [...without, saved].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
    });
    setMsg(editing ? "Updated ✓" : "Created ✓");
    setForm(empty); setEditing(null);
  }

  async function remove(id: number) {
    if (!confirm("Delete this service?")) return;
    const r = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (r.ok) setServices((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/20 pb-4">
        <div>
          <h1 className="gold-text font-serif text-3xl">Admin Dashboard</h1>
          <p className="text-sm text-gold/60">Signed in as {email}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/" className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10">View site</Link>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="gold-btn rounded-full px-4 py-2 text-sm">Sign out</button>
        </div>
      </header>

      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={save} className="gold-card h-fit rounded-2xl p-6">
          <h2 className="gold-text font-serif text-xl">{editing ? `Edit Service #${editing}` : "Add New Service"}</h2>
          <label className="mt-4 block text-sm text-gold/80">Title</label>
          <input value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} required
            className="mt-1 w-full rounded-lg border border-gold/30 bg-black/40 px-3 py-2 text-gold outline-none focus:border-gold" />
          <label className="mt-4 block text-sm text-gold/80">Features (one per line)</label>
          <textarea value={form.features} onChange={(e)=>setForm({...form, features:e.target.value})} rows={5}
            className="mt-1 w-full rounded-lg border border-gold/30 bg-black/40 px-3 py-2 text-gold outline-none focus:border-gold" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gold/80">Price label</label>
              <input value={form.price} onChange={(e)=>setForm({...form, price:e.target.value})} required
                className="mt-1 w-full rounded-lg border border-gold/30 bg-black/40 px-3 py-2 text-gold outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-sm text-gold/80">Sort order</label>
              <input type="number" value={form.sort_order} onChange={(e)=>setForm({...form, sort_order:Number(e.target.value)})}
                className="mt-1 w-full rounded-lg border border-gold/30 bg-black/40 px-3 py-2 text-gold outline-none focus:border-gold" />
            </div>
          </div>
          {msg && <p className="mt-3 text-sm text-gold-light">{msg}</p>}
          <div className="mt-6 flex gap-3">
            <button disabled={busy} className="gold-btn flex-1 rounded-full py-2">{busy ? "Saving…" : editing ? "Update" : "Create"}</button>
            {editing !== null && (
              <button type="button" onClick={startNew} className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10">Cancel</button>
            )}
          </div>
        </form>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="gold-text font-serif text-xl">Services ({services.length})</h2>
            <button onClick={startNew} className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10">+ New</button>
          </div>
          <ul className="mt-4 space-y-3">
            {services.map((s) => (
              <li key={s.id} className="gold-card rounded-xl p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="gold-text font-serif text-lg">{s.title}</h3>
                    <p className="text-xs text-gold/60">#{s.id} · sort {s.sort_order} · {s.price}</p>
                    <ul className="mt-2 text-sm text-gold/80">
                      {(s.features || []).map((f, i) => <li key={i}>• {f}</li>)}
                    </ul>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => startEdit(s)} className="rounded-full border border-gold/40 px-3 py-1 text-xs text-gold hover:bg-gold/10">Edit</button>
                    <button onClick={() => remove(s.id)} className="rounded-full border border-red-500/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10">Delete</button>
                  </div>
                </div>
              </li>
            ))}
            {services.length === 0 && (
              <li className="gold-card rounded-xl p-6 text-center text-sm text-gold/60">No services yet. Create your first one →</li>
            )}
          </ul>
        </div>
      </section>
    </main>
  );
}
