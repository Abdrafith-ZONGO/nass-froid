import { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

/**
 * Hook qui écoute les événements de sauvegarde/erreur et expose
 * un état {type: 'succes'|'erreur', message} à afficher dans un toast.
 */
function useToastSauvegarde() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timer;

    const onSauvegarde = () => {
      clearTimeout(timer);
      setToast({ type: "succes", message: "Sauvegardé" });
      timer = setTimeout(() => setToast(null), 2000);
    };

    const onErreur = () => {
      clearTimeout(timer);
      setToast({ type: "erreur", message: "Stockage plein ! Exportez une sauvegarde." });
      timer = setTimeout(() => setToast(null), 5000);
    };

    window.addEventListener("nf:sauvegarde", onSauvegarde);
    window.addEventListener("nf:erreur-stockage", onErreur);
    return () => {
      window.removeEventListener("nf:sauvegarde", onSauvegarde);
      window.removeEventListener("nf:erreur-stockage", onErreur);
      clearTimeout(timer);
    };
  }, []);

  return toast;
}

export function ToastSauvegarde() {
  const toast = useToastSauvegarde();

  if (!toast) return null;

  const estErreur = toast.type === "erreur";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-lg transition-all duration-300 ${
        estErreur
          ? "bg-red-600 text-white"
          : "bg-ink-900 text-white"
      }`}
    >
      {estErreur
        ? <AlertTriangle size={15} />
        : <CheckCircle2 size={15} className="text-emerald-400" />
      }
      {toast.message}
    </div>
  );
}
