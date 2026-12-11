'use client';

import { useState, type FormEvent } from 'react';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';

interface AdminLoginFormProps {
  brandName: string;
}

/** Password-protected Admin login gate verifying ADMIN_PASSWORD via API. */
export default function AdminLoginForm({ brandName }: AdminLoginFormProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }
      window.location.reload();
    } catch {
      setError('Network error while signing in.');
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-[#FAF6F0] px-4 py-12 text-[#352A22]">
      <div className="paper-grain" aria-hidden="true" />
      <section className="luxury-card relative z-10 w-full max-w-md px-7 py-9 text-left">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#F2EAE0] text-[#A6821E]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6821E]">
              {brandName} Studio
            </p>
            <h1 className="font-serif-luxury text-2xl font-semibold text-[#352A22]">
              Private Admin Portal
            </h1>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#6B5B4E]">
          Sign in with your studio <code className="rounded bg-[#F2EAE0] px-1 py-0.5">ADMIN_PASSWORD</code> to create, edit, and manage client wedding invitations.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#6B5B4E]"
            >
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl border border-[#D4AF37]/45 bg-white px-3.5 py-2.5 text-sm text-[#352A22] outline-none transition focus:border-[#A6821E] focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#A6821E] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Unlock Studio'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 flex items-center gap-2 border-t border-[#D4AF37]/25 pt-4 text-[11px] text-[#6B5B4E]">
          <ShieldCheck className="h-4 w-4 text-[#A6821E]" />
          Protected by HTTP-only HMAC-signed session cookie.
        </div>
      </section>
    </main>
  );
}
