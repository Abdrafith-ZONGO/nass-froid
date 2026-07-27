import { memo, useCallback, useState } from "react";
import { Copy, Download, Loader2, Plus, Trash2 } from "lucide-react";
import { EtapeBlock } from "./EtapeBlock";
import { Champ, InputDate, InputTexte, ZoneTexte } from "../ui/Champs";
import { StatusSelect } from "../ui/Statut";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { totalDevis, formaterMontant } from "../../utils/calculations";
import { ENTREPRISE } from "../../data/entreprise";

export const DevisForm = memo(function DevisForm({ devis, onChange, onDupliquer, onSupprimer }) {
  const [confirmationSuppression, setConfirmationSuppression] = useState(false);
  const [pdfEnCours, setPdfEnCours] = useState(false);

  const modifierEtape = useCallback((etapeId, patch) => {
    onChange({ etapes: devis.etapes.map((e) => (e.id === etapeId ? { ...e, ...patch } : e)) });
  }, [devis.etapes, onChange]);

  const ajouterEtape = useCallback(() => {
    onChange({
      etapes: [
        ...devis.etapes,
        {
          id: crypto.randomUUID(),
          nom: `Étape ${devis.etapes.length + 1}`,
          lignes: [{ id: crypto.randomUUID(), description: "", prix: 0, avance: 0, solde: 0 }],
        },
      ],
    });
  }, [devis.etapes, onChange]);

  const supprimerEtape = useCallback((etapeId) => {
    onChange({ etapes: devis.etapes.filter((e) => e.id !== etapeId) });
  }, [devis.etapes, onChange]);

  const exporterPDF = useCallback(async () => {
    if (pdfEnCours) return;
    setPdfEnCours(true);
    try {
      const { genererPDFDevis } = await import("../../utils/pdfGenerator");
      genererPDFDevis(devis);
    } finally {
      setPdfEnCours(false);
    }
  }, [devis, pdfEnCours]);

  return (
    <div className="flex flex-col gap-4 pb-10">
      {/* En-tête du document */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="tnum text-lg font-bold text-ice-900">{devis.numero}</p>
            <p className="text-xs text-ink-500">Devis</p>
          </div>
          <StatusSelect statut={devis.statut} onChange={(statut) => onChange({ statut })} />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Champ label="Client">
            <InputTexte
              value={devis.client}
              onChange={(e) => onChange({ client: e.target.value })}
              placeholder="Nom du client"
            />
          </Champ>
          <Champ label="Date">
            <InputDate value={devis.date} onChange={(e) => onChange({ date: e.target.value })} />
          </Champ>
          <Champ label="Adresse du client" className="sm:col-span-2">
            <ZoneTexte
              rows={2}
              value={devis.adresseClient}
              onChange={(e) => onChange({ adresseClient: e.target.value })}
              placeholder="Adresse complète (facultatif)"
            />
          </Champ>
        </div>
      </div>

      {/* Étapes */}
      {devis.etapes.map((etape) => (
        <EtapeBlock
          key={etape.id}
          etape={etape}
          onChange={(patch) => modifierEtape(etape.id, patch)}
          onSupprimer={() => supprimerEtape(etape.id)}
          suppressionEtapePossible={devis.etapes.length > 1}
        />
      ))}

      <Button variante="secondaire" icone={Plus} onClick={ajouterEtape} className="self-start">
        Ajouter une étape
      </Button>

      {/* Total général */}
      <div className="flex items-center justify-between rounded-2xl bg-ice-950 px-5 py-4 text-white">
        <span className="text-sm font-medium text-ice-200">Total général</span>
        <span className="tnum text-xl font-bold">
          {formaterMontant(totalDevis(devis))} {ENTREPRISE.devise}
        </span>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          variante="primaire"
          icone={pdfEnCours ? Loader2 : Download}
          onClick={exporterPDF}
          disabled={pdfEnCours}
          className={pdfEnCours ? "opacity-70" : ""}
        >
          {pdfEnCours ? "Génération..." : "Exporter en PDF"}
        </Button>
        <Button variante="secondaire" icone={Copy} onClick={onDupliquer}>
          Dupliquer
        </Button>
        <Button variante="danger" icone={Trash2} onClick={() => setConfirmationSuppression(true)} className="ml-auto">
          Supprimer
        </Button>
      </div>

      <ConfirmDialog
        ouvert={confirmationSuppression}
        titre="Supprimer ce devis ?"
        message={`Le devis ${devis.numero} sera définitivement supprimé. Cette action est irréversible.`}
        onAnnuler={() => setConfirmationSuppression(false)}
        onConfirmer={() => {
          setConfirmationSuppression(false);
          onSupprimer();
        }}
      />
    </div>
  );
});
