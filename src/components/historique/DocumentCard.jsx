import { memo } from "react";
import { Copy, FileText, Pencil, Receipt, Trash2 } from "lucide-react";
import { StatusBadge } from "../ui/Statut";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { montantDocument, formaterMontant } from "../../utils/calculations";
import { ENTREPRISE } from "../../data/entreprise";
import { useState } from "react";

function formaterDateCourte(dateISO) {
  if (!dateISO) return "";
  return new Date(dateISO).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export const DocumentCard = memo(function DocumentCard({
  document, onOuvrir, onDupliquer, onSupprimer
}) {
  const [confirmationSuppression, setConfirmationSuppression] = useState(false);
  const estDevis = document.type === "devis";
  const Icone = estDevis ? FileText : Receipt;

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-ice-400">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                estDevis ? "bg-ice-100 text-ice-800" : "bg-emerald-100 text-emerald-800"
              }`}
            >
              <Icone size={18} strokeWidth={2.2} />
            </div>
            <p className="tnum truncate text-sm font-bold text-ink-900">{document.numero}</p>
          </div>
          <StatusBadge statut={document.statut} />
        </div>

        <button onClick={onOuvrir} className="w-full text-left my-2 group-hover:text-ice-800 transition-colors">
          <p className="truncate text-sm font-semibold text-ink-900">{document.client || "Client non renseigné"}</p>
          <p className="mt-0.5 text-xs text-ink-500">{formaterDateCourte(document.date)}</p>
        </button>
      </div>

      <div className="flex items-center justify-between pt-3 mt-2 border-t border-line/60">
        <div>
          <span className="text-[10px] uppercase font-semibold text-ink-500 block">Montant</span>
          <p className="tnum text-base font-bold text-ink-900">
            {formaterMontant(montantDocument(document))} <span className="text-xs font-medium text-ink-500">{ENTREPRISE.devise}</span>
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onOuvrir}
            aria-label="Modifier"
            title="Ouvrir / Modifier"
            className="rounded-lg p-1.5 text-ink-500 hover:bg-ice-100 hover:text-ice-800 transition-colors"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDupliquer}
            aria-label="Dupliquer"
            title="Dupliquer"
            className="rounded-lg p-1.5 text-ink-500 hover:bg-ice-100 hover:text-ice-800 transition-colors"
          >
            <Copy size={15} />
          </button>
          <button
            onClick={() => setConfirmationSuppression(true)}
            aria-label="Supprimer"
            title="Supprimer"
            className="rounded-lg p-1.5 text-ink-500 hover:bg-red-100 hover:text-red-600 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <ConfirmDialog
        ouvert={confirmationSuppression}
        titre={`Supprimer ${estDevis ? "ce devis" : "cette facture"} ?`}
        message={`${document.numero} sera définitivement supprimé. Cette action est irréversible.`}
        onAnnuler={() => setConfirmationSuppression(false)}
        onConfirmer={() => {
          setConfirmationSuppression(false);
          onSupprimer();
        }}
      />
    </div>
  );
});
