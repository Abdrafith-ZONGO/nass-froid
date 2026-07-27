import { memo } from "react";
import { Trash2 } from "lucide-react";
import { InputNombre, InputTexte } from "../ui/Champs";
import { totalLigneFacture, formaterMontant } from "../../utils/calculations";

export const LigneFacture = memo(function LigneFacture({
  ligne, onChange, onSupprimer, suppressionPossible, mode = "desktop"
}) {
  const total = totalLigneFacture(ligne);

  if (mode === "mobile") {
    return (
      <div className="rounded-xl border border-line bg-frost-50 p-3.5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-ink-500 block mb-1">
              Désignation / Prestation
            </label>
            <InputTexte
              value={ligne.designation}
              onChange={(e) => onChange({ designation: e.target.value })}
              placeholder="Ex: Fourniture et pose split 1.5 CV..."
              className="bg-white text-base"
            />
          </div>
          <button
            type="button"
            onClick={onSupprimer}
            disabled={!suppressionPossible}
            aria-label="Supprimer la ligne"
            className="mt-6 rounded-lg p-2 text-ink-500 hover:bg-red-100 hover:text-red-600 disabled:opacity-30 shrink-0"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 items-end">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-ink-500 block mb-1">
              Qté
            </label>
            <InputNombre
              value={ligne.qte}
              onChange={(e) => onChange({ qte: e.target.valueAsNumber || 0 })}
              className="bg-white text-center text-base"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-ink-500 block mb-1">
              P.U.
            </label>
            <InputNombre
              value={ligne.pu}
              onChange={(e) => onChange({ pu: e.target.valueAsNumber || 0 })}
              className="bg-white text-right font-semibold text-base"
            />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-500 block mb-1 text-right">
              Total
            </span>
            <div className="tnum text-sm font-bold text-ink-900 py-2.5 px-2 rounded-xl bg-white border border-line text-right truncate">
              {formaterMontant(total)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <tr className="border-b border-line last:border-0">
      <td className="min-w-[200px] py-2 pr-2">
        <InputTexte
          value={ligne.designation}
          onChange={(e) => onChange({ designation: e.target.value })}
          placeholder="Désignation"
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-24 py-2 pr-2">
        <InputNombre
          value={ligne.qte}
          onChange={(e) => onChange({ qte: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white text-center"
        />
      </td>
      <td className="w-32 py-2 pr-2">
        <InputNombre
          value={ligne.pu}
          onChange={(e) => onChange({ pu: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white text-right font-semibold"
        />
      </td>
      <td className="w-32 py-2 pr-2 text-right tnum text-sm font-bold text-ink-900">
        {formaterMontant(total)}
      </td>
      <td className="w-9 py-2 text-center">
        <button
          type="button"
          onClick={onSupprimer}
          disabled={!suppressionPossible}
          aria-label="Supprimer la ligne"
          className="rounded-lg p-1.5 text-ink-300 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-30"
        >
          <Trash2 size={15} />
        </button>
      </td>
    </tr>
  );
});
