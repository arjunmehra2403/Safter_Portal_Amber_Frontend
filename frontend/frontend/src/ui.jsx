import {
  Component,
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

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
export const Loader = ({ text = "Loading…" }) => (
  <div className="loader">
    <Spinner />
    <p>{text}</p>
  </div>
);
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
