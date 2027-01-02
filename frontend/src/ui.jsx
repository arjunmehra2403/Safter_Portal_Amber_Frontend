import {
  Component,
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { CheckCircle2, AlertTriangle, Loader2, HardHat } from "lucide-react";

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
      <div className="toasts" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === "error" ? <AlertTriangle /> : <CheckCircle2 />}
            {t.text}
          </div>
        ))}
      </div>
    </Toast.Provider>
  );
}

export const Spinner = () => <Loader2 className="spin" aria-label="Loading" />;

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
      <div className="loader">
        <AlertTriangle />
        <p>Something went wrong.</p>
        <button onClick={() => location.reload()}>Reload page</button>
      </div>
    ) : (
      this.props.children
    );
  }
}
