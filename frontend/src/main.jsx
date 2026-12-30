import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ToastProvider, ErrorBoundary } from "./ui.jsx";
import "./styles.css";
createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <ToastProvider>
      <App />
    </ToastProvider>
  </ErrorBoundary>,
);
