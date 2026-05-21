"use client";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    const res = await signIn("credentials", { email, password, redirect: false, callbackUrl });
    setLoading(false);
    if (res?.error) setError("Invalid email or password");
    else router.push(callbackUrl);
  }

  return (
    <form onSubmit={onSubmit} className="gold-card w-full max-w-sm rounded-2xl p-8">
      <h1 className="gold-text text-center font-serif text-3xl">Admin Login</h1>
      <p className="mt-2 text-center text-sm text-gold/60">Bestie_Visuals Dashboard</p>
      <label className="mt-6 block text-sm text-gold/80">Email</label>
      <input value={email} onChange={(e)=>setEmail(e.target.value)} type="email" required
        className="mt-1 w-full rounded-lg border border-gold/30 bg-black/40 px-3 py-2 text-gold outline-none focus:border-gold" />
      <label className="mt-4 block text-sm text-gold/80">Password</label>
      <input value={password} onChange={(e)=>setPassword(e.target.value)} type="password" required
        className="mt-1 w-full rounded-lg border border-gold/30 bg-black/40 px-3 py-2 text-gold outline-none focus:border-gold" />
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <button disabled={loading} className="gold-btn mt-6 w-full rounded-full py-2.5">
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center px-4">
      <Suspense><LoginForm /></Suspense>
    </main>
  );
}
