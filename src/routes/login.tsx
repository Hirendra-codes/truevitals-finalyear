import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, Stethoscope, User } from "lucide-react";
import { TrueVitalsLogo } from "@/components/truevitals/Brand";
import { loginDemoUser, loginUser } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const result = loginUser({ email, password });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate({ to: "/" });
  };

  const handleDemo = (role: "Patient" | "Doctor") => {
    loginDemoUser(role);
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 flex flex-col justify-between px-4 py-6 sm:px-6">
      <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-blue-400/20 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-5xl flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white/80 backdrop-blur-md border border-white/80 px-3.5 py-2 rounded-full shadow-xs transition-all">
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 bg-white/70 backdrop-blur-md border border-white/80 px-3.5 py-1.5 rounded-full">
          <ShieldCheck size={14} className="text-sky-600" />
          HIPAA-Inspired Encrypted Telemetry Portal
        </div>
      </div>

      <main className="relative z-10 mx-auto my-8 w-full max-w-md">
        <div
          className="rounded-3xl p-7 sm:p-9 border border-white/80"
          style={{
            background: "rgba(255, 255, 255, 0.78)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            boxShadow: "0 24px 60px -15px rgba(14, 116, 144, 0.16), inset 0 1px 1px rgba(255, 255, 255, 0.9)",
          }}
        >
          <div className="flex flex-col items-center text-center mb-7">
            <TrueVitalsLogo compact />
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to access your vitals telemetry and TrueVitals AI assistant.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200/90 bg-white/90 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <span className="text-[11px] font-medium text-sky-600">
                  Min. 6 characters
                </span>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200/90 bg-white/90 pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 hover:bg-slate-900 text-white text-sm font-semibold py-3 px-5 shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              Sign In <ArrowRight size={15} />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200/80" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Sparkles size={12} className="text-sky-500" /> Instant Demo Access
            </span>
            <div className="h-px flex-1 bg-slate-200/80" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDemo("Patient")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/80 hover:bg-sky-100/80 text-sky-800 text-xs font-semibold py-2.5 px-3 transition-colors cursor-pointer"
            >
              <User size={14} /> Demo Patient
            </button>
            <button
              type="button"
              onClick={() => handleDemo("Doctor")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100/80 text-blue-800 text-xs font-semibold py-2.5 px-3 transition-colors cursor-pointer"
            >
              <Stethoscope size={14} /> Demo Doctor
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            New to TrueVitals?{" "}
            <Link to="/signup" className="font-semibold text-sky-600 hover:text-sky-700">
              Create an account
            </Link>
          </p>
        </div>
      </main>

      <footer className="relative z-10 text-center text-[11px] text-slate-400">
        TrueVitals Clinical Intelligence • Final Year Project Build
      </footer>
    </div>
  );
}
