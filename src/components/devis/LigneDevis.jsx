import { memo } from "react";
import { Trash2 } from "lucide-react";
import { InputNombre, InputTexte } from "../ui/Champs";

export const LigneDevis = memo(function LigneDevis({
  index, ligne, onChange, onSupprimer, suppressionPossible, mode = "desktop"
}) {
  if (mode === "mobile") {
    return (
      <div className="rounded-xl border border-line bg-frost-50 p-3.5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ice-100 text-[10px] font-bold text-ice-800 tnum">
                {index + 1}
              </span>
              <label className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                Prestation / Description
              </label>
            </div>
            <InputTexte
              value={ligne.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Description de la prestation..."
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
              Prix
            </label>
            <InputNombre
              value={ligne.prix}
              onChange={(e) => onChange({ prix: e.target.valueAsNumber || 0 })}
              className="bg-white font-semibold text-base"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-ink-500 block mb-1">
              Avance
            </label>
            <InputNombre
              value={ligne.avance}
              onChange={(e) => onChange({ avance: e.target.valueAsNumber || 0 })}
              className="bg-white text-base"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-ink-500 block mb-1">
              Solde
            </label>
            <InputNombre
              value={ligne.solde}
              onChange={(e) => onChange({ solde: e.target.valueAsNumber || 0 })}
              className="bg-white text-base font-medium"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <tr className="border-b border-line last:border-0">
      <td className="w-10 py-2 pr-2 text-center text-sm tnum text-ink-500 font-semibold">{index + 1}</td>
      <td className="min-w-[200px] py-2 pr-2">
        <InputTexte
          value={ligne.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Description de la prestation"
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white"
        />
      </td>
      <td className="w-32 py-2 pr-2">
        <InputNombre
          value={ligne.prix}
          onChange={(e) => onChange({ prix: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white text-right font-semibold"
        />
      </td>
      <td className="w-32 py-2 pr-2">
        <InputNombre
          value={ligne.avance}
          onChange={(e) => onChange({ avance: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white text-right"
        />
      </td>
      <td className="w-32 py-2 pr-2">
        <InputNombre
          value={ligne.solde}
          onChange={(e) => onChange({ solde: e.target.valueAsNumber || 0 })}
          className="border-transparent bg-transparent px-2 hover:border-line focus:bg-white text-right font-medium"
        />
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
