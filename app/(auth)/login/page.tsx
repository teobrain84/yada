"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setIsLoading(false);
    if (res?.error) {
      setError("Email o password non corretti. Riprova.");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-yada-obsidian flex items-center justify-center p-4">
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-yada-lime rounded-full opacity-5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-yada-lime rounded-full opacity-5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-yada-lime rounded-2xl mb-4 shadow-lime-glow">
            <span className="font-display font-black text-2xl text-yada-obsidian">Y</span>
          </div>
          <h1 className="font-display font-bold text-2xl text-white">Yada Preventivi</h1>
          <p className="text-white/40 text-sm mt-1">Accedi al tuo workspace</p>
        </div>

        {/* Card */}
        <div className="bg-yada-ink border border-white/10 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mario@yadafactory.it"
                required
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-white/20 focus:outline-none focus:border-yada-lime/60 focus:bg-white/8 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2.5 pr-10 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-white/20 focus:outline-none focus:border-yada-lime/60 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full btn-lime mt-2 flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {isLoading && <Loader2 size={15} className="animate-spin" />}
              {isLoading ? "Accesso in corso…" : "Accedi"}
            </button>
          </form>
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          © {new Date().getFullYear()} Yada Factory. Niente fuffa, solo cose che funzionano.
        </p>
      </div>
    </div>
  );
}
