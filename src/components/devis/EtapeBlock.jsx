import { memo, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import { LigneDevis } from "./LigneDevis";
import { InputTexte } from "../ui/Champs";
import { Button } from "../ui/Button";
import { sousTotalEtape, formaterMontant } from "../../utils/calculations";
import { ENTREPRISE } from "../../data/entreprise";

export const EtapeBlock = memo(function EtapeBlock({
  etape, onChange, onSupprimer, suppressionEtapePossible
}) {
  const ajouterLigne = useCallback(() => {
    onChange({
      lignes: [...etape.lignes, { id: crypto.randomUUID(), description: "", prix: 0, avance: 0, solde: 0 }],
    });
  }, [etape.lignes, onChange]);

  const supprimerLigne = useCallback((ligneId) => {
    onChange({ lignes: etape.lignes.filter((l) => l.id !== ligneId) });
  }, [etape.lignes, onChange]);

  const modifierLigne = useCallback((ligneId, patch) => {
    onChange({ lignes: etape.lignes.map((l) => (l.id === ligneId ? { ...l, ...patch } : l)) });
  }, [etape.lignes, onChange]);

  return (
    <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <InputTexte
          value={etape.nom}
          onChange={(e) => onChange({ nom: e.target.value })}
          placeholder="Nom de l'étape (ex. Gros-œuvres, Béton...)"
          className="max-w-xs font-semibold border-transparent px-2 hover:border-line focus:bg-frost-50 text-ink-900"
        />
        <div className="flex-1" />
        <button
          type="button"
          onClick={onSupprimer}
          disabled={!suppressionEtapePossible}
          aria-label="Supprimer l'étape"
          className="rounded-lg p-1.5 text-ink-300 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-30"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Mode Mobile : Cartes ergonomiques */}
      <div className="flex flex-col gap-3 sm:hidden mb-3">
        {etape.lignes.map((ligne, index) => (
          <LigneDevis
            key={ligne.id}
            index={index}
            ligne={ligne}
            onChange={(patch) => modifierLigne(ligne.id, patch)}
            onSupprimer={() => supprimerLigne(ligne.id)}
            suppressionPossible={etape.lignes.length > 1}
            mode="mobile"
          />
        ))}
      </div>

      {/* Mode Desktop : Tableau classique */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-line-strong text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
              <th className="w-10 py-2 text-center">N°</th>
              <th className="py-2">Description</th>
              <th className="w-32 py-2 text-right">Prix</th>
              <th className="w-32 py-2 text-right">Avance</th>
              <th className="w-32 py-2 text-right">Solde</th>
              <th className="w-9" />
            </tr>
          </thead>
          <tbody>
            {etape.lignes.map((ligne, index) => (
              <LigneDevis
                key={ligne.id}
                index={index}
                ligne={ligne}
                onChange={(patch) => modifierLigne(ligne.id, patch)}
                onSupprimer={() => supprimerLigne(ligne.id)}
                suppressionPossible={etape.lignes.length > 1}
                mode="desktop"
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Button
          variante="discret"
          taille="sm"
          icone={Plus}
          onClick={ajouterLigne}
          className="w-full sm:w-auto justify-center sm:justify-start"
        >
          Ajouter une ligne
        </Button>
        <p className="text-sm text-ink-500 ml-auto">
          Sous-total :{" "}
          <span className="tnum font-bold text-ink-900">
            {formaterMontant(sousTotalEtape(etape))} {ENTREPRISE.devise}
          </span>
        </p>
      </div>
    </div>
  );
});
