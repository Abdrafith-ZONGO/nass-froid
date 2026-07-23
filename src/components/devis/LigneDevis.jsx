import { Trash2 } from "lucide-react";
import { InputNombre, InputTexte } from "../ui/Champs";

export function LigneDevis({ index, ligne, onChange, onSupprimer, suppressionPossible }) {
  return (
    <tr className="border-b border-line last:border-0">
      <td className="w-10 py-1.5 pr-2 text-center text-sm tnum text-ink-500">{index + 1}</td>
      <td className="min-w-[180px] py-1.5 pr-2">
        <InputTexte
          value={ligne.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Description de la prestation"
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-28 py-1.5 pr-2">
        <InputNombre
          value={ligne.prix}
          onChange={(e) => onChange({ prix: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-28 py-1.5 pr-2">
        <InputNombre
          value={ligne.avance}
          onChange={(e) => onChange({ avance: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-28 py-1.5 pr-2">
        <InputNombre
          value={ligne.solde}
          onChange={(e) => onChange({ solde: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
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
