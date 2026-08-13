import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info", duration = 4000) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    const newToast = { id, message, type };

    setToasts((prev) => {
      // Si ya hay una notificación activa exactamente con el mismo mensaje, no duplicarla
      if (prev.some((t) => t.message === message)) {
        return prev;
      }
      return [...prev, newToast];
    });

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <aside
        className="toast-container"
        aria-label="Notificaciones del sistema"
        role="region"
      >
        {toasts.map((toast) => {
          let Icon = Info;
          let tipoTexto = "Información";
          if (toast.type === "success") {
            Icon = CheckCircle2;
            tipoTexto = "Éxito";
          }
          if (toast.type === "error") {
            Icon = AlertCircle;
            tipoTexto = "Error";
          }
          if (toast.type === "warning") {
            Icon = AlertTriangle;
            tipoTexto = "Atención";
          }

          return (
            <div
              key={toast.id}
              className={`toast-item toast-${toast.type}`}
              role={toast.type === "error" ? "alert" : "status"}
              aria-live={toast.type === "error" ? "assertive" : "polite"}
            >
              <Icon className="toast-icon" size={20} aria-hidden="true" />
              <div className="toast-content">
                <span className="sr-only">{tipoTexto}: </span>
                {toast.message}
              </div>
              <button
                type="button"
                className="toast-close"
                onClick={() => removeToast(toast.id)}
                aria-label="Cerrar notificación"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </aside>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast debe usarse dentro de un ToastProvider");
  }
  return context;
}
