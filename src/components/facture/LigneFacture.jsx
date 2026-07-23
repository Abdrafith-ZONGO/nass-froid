import { Trash2 } from "lucide-react";
import { InputNombre, InputTexte } from "../ui/Champs";
import { totalLigneFacture, formaterMontant } from "../../utils/calculations";

export function LigneFacture({ ligne, onChange, onSupprimer, suppressionPossible }) {
  return (
    <tr className="border-b border-line last:border-0">
      <td className="min-w-[180px] py-1.5 pr-2">
        <InputTexte
          value={ligne.designation}
          onChange={(e) => onChange({ designation: e.target.value })}
          placeholder="Désignation"
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-20 py-1.5 pr-2">
        <InputNombre
          value={ligne.qte}
          onChange={(e) => onChange({ qte: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-28 py-1.5 pr-2">
        <InputNombre
          value={ligne.pu}
          onChange={(e) => onChange({ pu: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-28 py-1.5 pr-2 text-right tnum text-sm font-medium text-ink-900">
        {formaterMontant(totalLigneFacture(ligne))}
      </td>
      <td className="w-9 py-1.5 text-center">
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
}
