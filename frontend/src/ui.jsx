import {
  Component,
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { CheckCircle2, AlertTriangle, Loader2, HardHat, X } from "lucide-react";

const toastStyles = `
@keyframes tst-in { from { opacity: 0; transform: translateY(-16px) scale(.95) } }
@keyframes tst-pop { 0% { transform: scale(0) } 70% { transform: scale(1.15) } }
@keyframes tst-bar { to { transform: scaleX(0) } }
.tst-in { animation: tst-in .35s cubic-bezier(.2,.9,.3,1.3) both }
.tst-pop { animation: tst-pop .5s ease both }
.tst-bar { transform-origin: left; animation: tst-bar 4.5s linear forwards }
@media (prefers-reduced-motion: reduce) { .tst-in, .tst-pop, .tst-bar { animation: none } }
`;

const Toast = createContext(() => {});
export const useToast = () => useContext(Toast);

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const toast = useCallback((text, type = "success") => {
    const id = Math.random();
    setList((l) => [...l.slice(-2), { id, text, type }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4500);
  }, []);

  return (
    <Toast.Provider value={toast}>
      {children}
      <style>{toastStyles}</style>
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col gap-3 sm:left-auto sm:right-5 sm:top-5 sm:w-[360px]"
      >
        {list.map((t) => {
          const bad = t.type === "error";
          const Icon = bad ? AlertTriangle : CheckCircle2;

          return (
            <div
              key={t.id}
              role={bad ? "alert" : "status"}
              className="tst-in pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-[#102b46] p-3.5 pr-2.5 text-white shadow-2xl shadow-[#102b46]/30"
            >
              <span
                className={`tst-pop flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  bad ? "bg-red-500 text-white" : "bg-[#ffc20e] text-[#102b46]"
                }`}
              >
                <Icon size={21} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold">
                  {bad ? "Something went wrong" : "Success"}
                </p>
                <p className="mt-0.5 break-words text-xs text-slate-300">
                  {t.text}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close notification"
                onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>

              <span
                aria-hidden="true"
                className={`tst-bar absolute bottom-0 left-0 h-1 w-full ${
                  bad ? "bg-red-500" : "bg-[#ffc20e]"
                }`}
              />
            </div>
          );
        })}
      </div>
    </Toast.Provider>
  );
}

export const Spinner = () => (
  <Loader2 size={16} className="animate-spin" aria-label="Loading" />
);

/* ================= LOADER ================= */

const loaderStyles = `
@keyframes ld-spin { to { transform: rotate(360deg) } }
@keyframes ld-pulse { 0% { transform: scale(.75); opacity: .7 } 100% { transform: scale(1.45); opacity: 0 } }
@keyframes ld-bob { 50% { transform: translateY(-5px) rotate(-6deg) } }
@keyframes ld-bar { from { transform: translateX(-100%) } to { transform: translateX(260%) } }
@keyframes ld-dot { 0%,80%,100% { opacity: .25; transform: none } 40% { opacity: 1; transform: translateY(-4px) } }
@keyframes ld-in { from { opacity: 0; transform: translateY(8px) } }
.ld-in { animation: ld-in .4s ease both }
.ld-spin { animation: ld-spin 1.2s linear infinite }
.ld-reverse { animation: ld-spin 3s linear infinite reverse }
.ld-pulse { animation: ld-pulse 1.8s ease-out infinite }
.ld-bob { animation: ld-bob 1.6s ease-in-out infinite }
.ld-bar { animation: ld-bar 1.4s ease-in-out infinite }
.ld-dot { animation: ld-dot 1.2s ease-in-out infinite }
.ld-ring {
  background: conic-gradient(transparent 10%, #ffc20e 60%, #102b46);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5px));
}
@media (prefers-reduced-motion: reduce) {
  .ld-in, .ld-reverse, .ld-pulse, .ld-bob, .ld-bar, .ld-dot { animation: none }
  .ld-spin { animation-duration: 4s }
}
`;

export const Loader = ({ text = "Loading…", fullScreen = false }) => (
  <div
    role="status"
    className={`ld-in flex w-full flex-col items-center justify-center gap-5 px-6 py-10 text-center ${
      fullScreen ? "fixed inset-0 z-50 bg-[#f1f4f8]/95" : "min-h-[60vh]"
    }`}
  >
    <style>{loaderStyles}</style>

    <div aria-hidden="true" className="relative h-28 w-28">
      <div className="ld-pulse absolute inset-2 rounded-full bg-[#ffc20e]/30" />
      <div className="ld-ring ld-spin absolute inset-0 rounded-full" />
      <div className="ld-reverse absolute inset-3 rounded-full border-2 border-dashed border-[#102b46]/25" />
      <div className="absolute inset-6 flex items-center justify-center rounded-full bg-[#102b46] shadow-xl shadow-[#102b46]/30">
        <HardHat size={30} className="ld-bob text-[#ffc20e]" />
      </div>
    </div>

    <p className="max-w-xs text-sm font-extrabold tracking-wide text-[#102b46]">
      {text}
    </p>

    <div
      aria-hidden="true"
      className="h-1.5 w-44 overflow-hidden rounded-full bg-slate-200"
    >
      <div className="ld-bar h-full w-2/5 rounded-full bg-gradient-to-r from-[#102b46] to-[#ffc20e]" />
    </div>

    <div aria-hidden="true" className="flex gap-1.5">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className="ld-dot h-2 w-2 rounded-full bg-[#ffc20e]"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </div>
  </div>
);

/* ================= ERROR BOUNDARY ================= */

export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <AlertTriangle size={36} className="text-red-500" />
        <p>Something went wrong.</p>
        <button
          onClick={() => location.reload()}
          className="rounded-xl bg-[#102b46] px-5 py-3 text-sm font-bold text-white"
        >
          Reload page
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
