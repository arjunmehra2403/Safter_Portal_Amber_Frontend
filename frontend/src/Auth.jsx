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
  CheckCircle2,
  Fingerprint,
  ChevronDown,
  AlertCircle,
} from "lucide-react";

import { Spinner, useToast } from "./ui";

/* ================= ANIMATIONS ================= */

const styles = `
@keyframes au-rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes au-sweep { to { transform: rotate(360deg) } }
@keyframes au-tape { to { background-position: 56px 0 } }
@keyframes au-ping { 0% { transform: scale(.6); opacity: .8 } 100% { transform: scale(1.6); opacity: 0 } }
@keyframes au-shake { 20%,60% { transform: translateX(-6px) } 40%,80% { transform: translateX(6px) } }
.au-rise { animation: au-rise .55s cubic-bezier(.2,.8,.2,1) both }
.au-sweep { animation: au-sweep 7s linear infinite }
.au-ping { animation: au-ping 2.8s ease-out infinite }
.au-shake { animation: au-shake .4s ease }
.au-tape {
  background: repeating-linear-gradient(135deg, #ffc20e 0 14px, #0b2036 14px 28px);
  background-size: 39.6px 100%;
  animation: au-tape 2.5s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .au-rise, .au-sweep, .au-ping, .au-shake, .au-tape { animation: none }
}
`;

const delay = (ms) => ({ animationDelay: `${ms}ms` });

/* ================= BRAND (logo only) ================= */

export const Brand = () => (
  <div className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-lg shadow-black/10">
    <img
      src="/company.png"
      alt="Company logo"
      className="h-8 max-w-[140px] object-contain sm:h-9"
    />
  </div>
);

/* ================= FIELDS ================= */

const inputClass =
  "peer h-12 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-11 pr-11 text-base font-medium text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#102b46] focus:bg-white focus:ring-4 focus:ring-[#ffc20e]/25 sm:text-sm";

const iconClass =
  "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition peer-focus:text-[#102b46]";

const Label = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="block text-xs font-bold text-slate-600">
    {children}
  </label>
);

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
      <Label htmlFor={name}>{label}</Label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword ? (show ? "text" : "password") : type}
          placeholder={placeholder}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          className={inputClass}
        />
        <Icon size={17} className={iconClass} />

        {isPassword && (
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow(!show)}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#102b46]"
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
    </div>
  );
}

function AuthSelect({ label, name, list, icon: Icon }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={name}>{label}</Label>

      <div className="relative">
        <select
          id={name}
          name={name}
          defaultValue=""
          required
          className={`${inputClass} appearance-none`}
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
        <Icon size={17} className={iconClass} />
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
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
      className={`relative flex min-w-0 flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition-all duration-200 active:scale-[0.97] sm:flex-row sm:items-center sm:gap-3 ${
        selected
          ? "border-[#102b46] bg-[#102b46]/5 shadow-md"
          : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300"
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
          selected
            ? "bg-[#102b46] text-[#ffc20e]"
            : "bg-slate-100 text-slate-500"
        }`}
      >
        <Icon size={20} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold text-slate-800">
          {title}
        </span>
        <span className="block text-[11px] font-medium text-slate-500">
          {desc}
        </span>
      </span>

      {selected && (
        <CheckCircle2
          size={18}
          className="au-rise absolute right-3 top-3 text-[#102b46] sm:static"
        />
      )}
    </button>
  );
}

/* ================= LEFT PANEL ================= */

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Safety first",
    text: "Create a safer workplace.",
  },
  {
    icon: Fingerprint,
    title: "Secure access",
    text: "Role-based portal access.",
  },
];

function Hero() {
  return (
    <section className="relative flex flex-col overflow-hidden bg-gradient-to-br from-[#163a5c] via-[#102b46] to-[#0b2036] px-5 pb-16 pt-6 text-white sm:px-10 lg:min-h-screen lg:justify-between lg:px-12 lg:py-10 xl:px-16">
      {/* radar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full border border-white/10"
      >
        <div className="au-sweep absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0_75%,rgba(255,194,14,0.22))]" />
        <div className="absolute inset-16 rounded-full border border-white/10" />
        <div className="absolute inset-32 rounded-full border border-white/10" />
        <div className="au-ping absolute inset-32 rounded-full border-2 border-[#ffc20e]/50" />
      </div>

      <div className="au-rise relative">
        <Brand />
      </div>

      <div className="relative mt-8 lg:my-10">
        <h1
          className="au-rise font-heading text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl"
          style={delay(100)}
        >
          Every Shift.
          <br />
          Every Worker.
          <br />
          <span className="text-[#ffc20e]">Safe.</span>
        </h1>

        <p
          className="au-rise mt-4 max-w-md text-sm leading-7 text-slate-300 sm:text-base"
          style={delay(200)}
        >
          A smarter way to report safety issues, maintain workplace discipline
          and track corrective actions across manufacturing units.
        </p>

        <div className="mt-8 hidden max-w-md grid-cols-2 gap-3 sm:grid">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="au-rise" style={delay(300 + i * 100)}>
              <div className="group h-full rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#ffc20e]/50 hover:bg-white/10">
                <Icon
                  size={24}
                  className="mb-3 text-[#ffc20e] transition group-hover:scale-110"
                />
                <p className="text-sm font-bold">{title}</p>
                <p className="mt-1 text-xs text-slate-300">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="au-rise relative mt-6 lg:mt-0" style={delay(500)}>
        <p className="mb-3 text-xs font-semibold text-slate-400">
          Manufacturing units
        </p>
        <div className="flex flex-wrap gap-2">
          {["DDN-4", "DDN-5", "DDN-6"].map((plant) => (
            <span
              key={plant}
              className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold transition hover:border-[#ffc20e] hover:text-[#ffc20e]"
            >
              <Building2 size={13} />
              {plant}
            </span>
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="au-tape absolute inset-x-0 bottom-0 h-2"
      />
    </section>
  );
}

/* ================= MAIN AUTH ================= */

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [role, setRole] = useState("hod");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [opt, setOpt] = useState({ UNITS: [], DEPARTMENTS: [] });

  const toast = useToast();

  useEffect(() => {
    api("/signup-options")
      .then(setOpt)
      .catch(() => setError("Cannot reach the server"));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const formData = Object.fromEntries(new FormData(e.target));

      const r = await api(signup ? "/register" : "/login", {
        method: "POST",
        body: { ...formData, role },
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
    <main className="min-h-screen overflow-x-hidden bg-[#eef2f7] lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <style>{styles}</style>

      <Hero />

      <section className="relative flex px-4 pb-8 sm:px-8 lg:h-screen lg:overflow-y-auto lg:py-8">
        <div
          className="au-rise relative -mt-8 mx-auto w-full max-w-[580px] self-start rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-[#102b46]/10 sm:p-8 lg:my-auto"
          style={delay(150)}
        >
          {/* TABS */}
          <div className="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <span
              aria-hidden="true"
              className={`absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow transition-transform duration-300 ${
                signup ? "translate-x-full" : ""
              }`}
            />
            {[
              [false, "Sign In", LogIn],
              [true, "Create Account", UserPlus],
            ].map(([value, text, Icon]) => (
              <button
                key={text}
                type="button"
                aria-pressed={signup === value}
                onClick={() => {
                  if (signup === value) return;
                  setSignup(value);
                  setError("");
                }}
                className={`relative flex h-10 items-center justify-center gap-2 rounded-lg text-[13px] font-extrabold transition ${
                  signup === value
                    ? "text-[#102b46]"
                    : "text-slate-500 hover:text-[#102b46]"
                }`}
              >
                <Icon size={15} />
                {text}
              </button>
            ))}
          </div>

          {/* HEADER */}
          <div key={String(signup)} className="au-rise my-6">
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-[#102b46] sm:text-3xl">
              {signup ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {signup
                ? "Complete your details to get started."
                : "Sign in to access your safety dashboard."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {signup ? (
              <div key="signup" className="au-rise space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-600">
                    Select account role
                  </p>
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
              </div>
            ) : (
              <div key="login" className="au-rise space-y-4">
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

            {error && (
              <div
                role="alert"
                className="au-shake flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-3 text-xs font-semibold text-red-700"
              >
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#102b46] px-5 text-sm font-extrabold text-white shadow-lg shadow-[#102b46]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/20 transition-all duration-700 group-hover:left-[120%]"
              />
              {busy ? (
                <>
                  <Spinner />
                  Please wait...
                </>
              ) : (
                <>
                  {signup ? "Create Account" : "Sign In to Portal"}
                  <ArrowRight
                    size={18}
                    className="text-[#ffc20e] transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-400">
            <ShieldCheck size={14} className="text-emerald-600" />
            Secure access
          </p>
        </div>
      </section>
    </main>
  );
}
