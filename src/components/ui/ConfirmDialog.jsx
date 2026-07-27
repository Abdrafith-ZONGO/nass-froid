import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";

export function ConfirmDialog({
  ouvert, titre, message, onConfirmer, onAnnuler, texteConfirmer = "Supprimer"
}) {
  // Fermer avec la touche Escape
  useEffect(() => {
    if (!ouvert) return;
    const gererEscape = (e) => { if (e.key === "Escape") onAnnuler(); };
    document.addEventListener("keydown", gererEscape);
    return () => document.removeEventListener("keydown", gererEscape);
  }, [ouvert, onAnnuler]);

  if (!ouvert) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 backdrop-blur-sm p-4"
      onClick={onAnnuler}
      role="presentation"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-line flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-titre"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600 border border-red-200">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="confirm-titre" className="text-base font-bold text-ink-900">
              {titre}
            </h2>
            <p className="mt-1 text-sm text-ink-500 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-3 pt-4 border-t border-line/60">
          <Button variante="secondaire" onClick={onAnnuler}>
            Annuler
          </Button>
          <Button variante="danger" onClick={onConfirmer}>
            {texteConfirmer}
          </Button>
        </div>
      </div>
    </div>
  );
}
