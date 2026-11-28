import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Stethoscope, User } from "lucide-react";
import { TrueVitalsLogo } from "@/components/truevitals/Brand";
import { signupUser } from "@/lib/auth";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Patient" | "Doctor">("Patient");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const result = signupUser({ fullName, email, password, role });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 flex flex-col justify-between px-4 py-6 sm:px-6">
      <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-blue-400/20 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-5xl flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white/80 backdrop-blur-md border border-white/80 px-3.5 py-2 rounded-full shadow-xs transition-all">
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 bg-white/70 backdrop-blur-md border border-white/80 px-3.5 py-1.5 rounded-full">
          <ShieldCheck size={14} className="text-sky-600" />
          Smart Telemetry & AI Triage Onboarding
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
          <div className="flex flex-col items-center text-center mb-6">
            <TrueVitalsLogo compact />
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Start monitoring vitals and get instant AI clinical guidance.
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
                I am joining as a
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole("Patient")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-semibold transition-all cursor-pointer ${
                    role === "Patient"
                      ? "border-sky-500 bg-sky-50 text-sky-800 shadow-xs"
                      : "border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <User size={15} className={role === "Patient" ? "text-sky-600" : "text-slate-400"} />
                  Patient
                </button>
                <button
                  type="button"
                  onClick={() => setRole("Doctor")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-semibold transition-all cursor-pointer ${
                    role === "Doctor"
                      ? "border-blue-500 bg-blue-50 text-blue-800 shadow-xs"
                      : "border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Stethoscope size={15} className={role === "Doctor" ? "text-blue-600" : "text-slate-400"} />
                  Doctor
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Hirendra Bhatta"
                  className="w-full rounded-xl border border-slate-200/90 bg-white/90 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 transition-all"
                />
              </div>
            </div>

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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Create Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-sm font-semibold py-3 px-5 shadow-md shadow-sky-500/20 hover:shadow-lg transition-all cursor-pointer"
            >
              Create Account <ArrowRight size={15} />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-sky-600 hover:text-sky-700">
              Sign in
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
