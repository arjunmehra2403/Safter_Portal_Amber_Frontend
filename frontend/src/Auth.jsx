import { useEffect, useState } from "react";
import { api } from "./api";
import {
  HardHat,
  ShieldCheck,
  LogIn,
  UserPlus,
  Mail,
  LockKeyhole,
  UserRound,
  Building2,
  Layers3,
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  CheckCircle2,
  Fingerprint,
} from "lucide-react";

import { Spinner, useToast } from "./ui";

/* ================= BRAND ================= */

export const Brand = () => (
  <div className="flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffc20e]">
      <ShieldCheck size={26} className="text-[#102b46]" />
    </div>

    <div>
      <h2 className="text-lg font-extrabold leading-tight tracking-wide text-white">
        AMBER
      </h2>
      <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#ffc20e]">
        Safety Portal
      </p>
    </div>

    <div className="ml-2 h-8 w-px bg-white/20" />

    <img
      src="/company.png"
      alt="Company"
      className="h-8 max-w-[95px] object-contain"
    />
  </div>
);

/* ================= INPUT ================= */

function AuthField({
  label,
  name,
  type = "text",
  placeholder,
  icon: Icon,
  autoComplete,
  minLength,
}) {
  const [show, setShow] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="min-w-0 space-y-1.5">
      <label
        htmlFor={name}
        className="block text-[12px] font-bold tracking-wide text-slate-600"
      >
        {label}
      </label>

      <div className="group relative">
        <Icon
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#102b46]"
        />

        <input
          id={name}
          name={name}
          type={isPassword ? (show ? "text" : "password") : type}
          placeholder={placeholder}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-[13px] font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#102b46] focus:bg-white focus:ring-2 focus:ring-[#102b46]/10"
        />

        {isPassword && (
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#102b46]"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}

/* ================= SELECT ================= */

function AuthSelect({ label, name, list, icon: Icon }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label
        htmlFor={name}
        className="block text-[12px] font-bold tracking-wide text-slate-600"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <select
          id={name}
          name={name}
          defaultValue=""
          required
          className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-[13px] font-medium text-slate-700 outline-none focus:border-[#102b46] focus:bg-white focus:ring-2 focus:ring-[#102b46]/10"
        >
          <option value="" disabled>
            Select {label}
          </option>

          {list.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

/* ================= ROLE ================= */

function RoleCard({ selected, onClick, icon: Icon, title, desc }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-all ${
        selected
          ? "border-[#102b46] bg-[#102b46]/[0.05] ring-1 ring-[#102b46]/10"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          selected
            ? "bg-[#102b46] text-[#ffc20e]"
            : "bg-slate-100 text-slate-500"
        }`}
      >
        <Icon size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-extrabold text-slate-800">{title}</p>

        <p className="mt-0.5 text-[10px] font-medium text-slate-500">{desc}</p>
      </div>

      {selected && (
        <CheckCircle2 size={17} className="shrink-0 text-[#102b46]" />
      )}
    </button>
  );
}

/* ================= MAIN AUTH ================= */

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [role, setRole] = useState("hod");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [opt, setOpt] = useState({
    UNITS: [],
    DEPARTMENTS: [],
  });

  const toast = useToast();

  useEffect(() => {
    api("/signup-options")
      .then(setOpt)
      .catch(() => setError("Cannot reach the server"));
  }, []);

  /* ================= SUBMIT ================= */

  async function submit(e) {
    e.preventDefault();

    setBusy(true);
    setError("");

    try {
      const formData = Object.fromEntries(new FormData(e.target));

      const r = await api(signup ? "/register" : "/login", {
        method: "POST",
        body: {
          ...formData,
          role,
        },
      });

      sessionStorage.setItem("token", r.token);

      sessionStorage.setItem("user", JSON.stringify(r.user));

      toast(`Welcome, ${r.user.name}`);

      onLogin(r.user);
    } catch (x) {
      setError(x.message || "Something went wrong");

      toast(x.message || "Something went wrong", "error");

      setBusy(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#f1f4f8] lg:h-screen lg:overflow-hidden">
      {/* BACKGROUND */}

      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#ffc20e]/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#102b46]/10 blur-3xl" />

      <div className="relative mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:h-screen lg:min-h-0 lg:grid-cols-[0.85fr_1.15fr]">
        {/* ================= LEFT SIDE ================= */}

        <section className="relative flex flex-col justify-between overflow-hidden bg-[#102b46] px-6 py-7 text-white sm:px-10 lg:px-10 lg:py-9 xl:px-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/[0.07]" />

          <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border border-white/[0.07]" />

          <div className="relative z-10">
            <Brand />
          </div>

          <div className="relative z-10 my-10 lg:my-0">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#ffc20e]/30 bg-[#ffc20e]/10 px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[#ffc20e]" />

              <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#ffc20e]">
                Workplace Safety Management
              </span>
            </div>

            <h1 className="font-heading text-4xl font-extrabold leading-[1.05] sm:text-5xl xl:text-[62px]">
              Every Shift.
              <br />
              Every Worker.
              <br />
              <span className="text-[#ffc20e]">Safe.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
              A smarter way to report safety issues, maintain workplace
              discipline and track corrective actions across manufacturing
              units.
            </p>

            {/* FEATURE CARDS */}

            <div className="mt-8 hidden max-w-md grid-cols-2 gap-3 sm:grid lg:grid">
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
                <ShieldCheck size={23} className="mb-3 text-[#ffc20e]" />

                <p className="text-sm font-bold">Safety First</p>

                <p className="mt-1 text-xs text-slate-400">
                  Create a safer workplace.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
                <Fingerprint size={23} className="mb-3 text-[#ffc20e]" />

                <p className="text-sm font-bold">Secure Access</p>

                <p className="mt-1 text-xs text-slate-400">
                  Role-based portal access.
                </p>
              </div>
            </div>

            {/* PLANTS */}

            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
                Manufacturing Units
              </p>

              <div className="flex flex-wrap gap-2">
                {["DDN-4", "DDN-5", "DDN-6"].map((plant) => (
                  <span
                    key={plant}
                    className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold"
                  >
                    {plant}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 hidden items-center justify-between border-t border-white/10 pt-5 text-[11px] text-slate-400 lg:flex">
            <span>© {new Date().getFullYear()} Amber Group India</span>

            <span className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-[#ffc20e]" />
              Secure Portal
            </span>
          </div>
        </section>

        {/* ================= RIGHT SIDE ================= */}

        <section className="flex items-center justify-center px-5 py-8 sm:px-8 lg:overflow-y-auto lg:px-10 lg:py-5 xl:px-14">
          <div className="w-full max-w-[600px]">
            {/* HEADER */}

            <div className="mb-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#102b46] text-[#ffc20e] shadow-md">
                {signup ? <UserPlus size={21} /> : <LogIn size={21} />}
              </div>

              <p className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-[#b18a00]">
                {signup ? "Join Amber Safety" : "Welcome Back"}
              </p>

              <h2 className="mt-1 font-heading text-3xl font-extrabold tracking-tight text-[#102b46] sm:text-4xl">
                {signup ? "Create Your Account" : "Sign In"}
              </h2>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {signup
                  ? "Complete your details to get started."
                  : "Sign in to access your safety dashboard."}
              </p>
            </div>

            {/* FORM */}

            <form onSubmit={submit} className="space-y-4">
              {/* ROLE */}

              {signup && (
                <div className="space-y-2">
                  <label className="block text-[12px] font-bold text-slate-600">
                    Select Account Role
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <RoleCard
                      selected={role === "hod"}
                      onClick={() => setRole("hod")}
                      icon={HardHat}
                      title="HOD"
                      desc="Report safety issues"
                    />

                    <RoleCard
                      selected={role === "plant_head"}
                      onClick={() => setRole("plant_head")}
                      icon={ShieldCheck}
                      title="Plant Head"
                      desc="Review and manage"
                    />
                  </div>
                </div>
              )}

              {/* SIGNUP FIELDS - 2 COLUMN */}

              {signup && (
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <AuthField
                    label="Full Name"
                    name="name"
                    placeholder="Enter full name"
                    icon={UserRound}
                    autoComplete="name"
                  />

                  <AuthField
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="name@company.com"
                    icon={Mail}
                    autoComplete="email"
                  />

                  {role === "hod" && (
                    <>
                      <AuthSelect
                        label="Unit"
                        name="unit"
                        list={opt.UNITS}
                        icon={Building2}
                      />

                      <AuthSelect
                        label="Department"
                        name="department"
                        list={opt.DEPARTMENTS}
                        icon={Layers3}
                      />
                    </>
                  )}

                  <AuthField
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Minimum 8 characters"
                    icon={LockKeyhole}
                    autoComplete="new-password"
                    minLength={8}
                  />

                  <AuthField
                    label="Company Invite Code"
                    name="code"
                    type="password"
                    placeholder="Enter invite code"
                    icon={Fingerprint}
                    autoComplete="off"
                  />
                </div>
              )}

              {/* LOGIN FIELDS */}

              {!signup && (
                <div className="space-y-4">
                  <AuthField
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="name@company.com"
                    icon={Mail}
                    autoComplete="email"
                  />

                  <AuthField
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    icon={LockKeyhole}
                    autoComplete="current-password"
                  />
                </div>
              )}

              {/* ERROR */}

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700"
                >
                  {error}
                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={busy}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#102b46] px-5 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-[#102b46]/15 transition-all hover:bg-[#193f60] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Spinner />
                    Please wait...
                  </>
                ) : (
                  <>
                    {signup ? <UserPlus size={18} /> : <LogIn size={18} />}

                    {signup ? "CREATE ACCOUNT" : "SIGN IN TO PORTAL"}

                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              {/* SWITCH */}

              <div className="flex flex-wrap items-center justify-center gap-1 pt-1 text-xs text-slate-500">
                {signup ? "Already have an account?" : "Don't have an account?"}

                <button
                  type="button"
                  onClick={() => {
                    setSignup(!signup);
                    setError("");
                  }}
                  className="font-extrabold text-[#102b46] underline-offset-4 hover:text-[#b18a00] hover:underline"
                >
                  {signup ? "Sign In" : "Create Account"}
                </button>
              </div>
            </form>

            {/* FOOTER */}

            <div className="mt-6 border-t border-slate-200 pt-4 text-center">
              <p className="flex items-center justify-center gap-2 text-[11px] font-medium text-slate-400">
                <ShieldCheck size={14} className="text-emerald-600" />
                Secure Access · Amber Safety Portal
              </p>

              <p className="mt-2 text-[10px] text-slate-400">
                © {new Date().getFullYear()} Amber Group India. All rights
                reserved.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
