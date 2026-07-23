import { useState } from "react";
import { Copy, Download, MessageCircle, Plus, RotateCcw, Trash2 } from "lucide-react";
import { LigneFacture } from "./LigneFacture";
import { Champ, InputDate, InputTexte, ZoneTexte } from "../ui/Champs";
import { StatusSelect } from "../ui/Statut";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { totalFacture, formaterMontant } from "../../utils/calculations";
import { genererPDFFacture } from "../../utils/pdfGenerator";
import { ENTREPRISE } from "../../data/entreprise";

export function FactureForm({ facture, onChange, onChangeMontantLettres, onRegenererMontantLettres, onDupliquer, onSupprimer }) {
  const [confirmationSuppression, setConfirmationSuppression] = useState(false);

  const modifierLigne = (ligneId, patch) => {
    onChange({ lignes: facture.lignes.map((l) => (l.id === ligneId ? { ...l, ...patch } : l)) });
  };

  const ajouterLigne = () => {
    onChange({
      lignes: [...facture.lignes, { id: crypto.randomUUID(), designation: "", qte: 1, pu: 0 }],
    });
  };

  const supprimerLigne = (ligneId) => {
    onChange({ lignes: facture.lignes.filter((l) => l.id !== ligneId) });
  };

  const envoyerWhatsApp = () => {
    const total = totalFacture(facture);
    const nomClient = facture.client?.trim() ? ` ${facture.client}` : "";
    const texte = `Bonjour${nomClient},\n\nVeuillez trouver ci-joint la Facture N° ${facture.numero} d'un montant total de ${formaterMontant(total)} ${ENTREPRISE.devise} de la société Nass Froid.\n\nMerci pour votre confiance !\nCordialement,\nNass Froid`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank");
  };

  return (
    <div className="flex flex-col gap-4 pb-10">
      {/* En-tête du document */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="tnum text-lg font-bold text-ice-900">{facture.numero}</p>
            <p className="text-xs text-ink-500">Facture</p>
          </div>
          <StatusSelect statut={facture.statut} onChange={(statut) => onChange({ statut })} />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Champ label="Client">
            <InputTexte
              value={facture.client}
              onChange={(e) => onChange({ client: e.target.value })}
              placeholder="Nom du client"
            />
          </Champ>
          <Champ label="Date">
            <InputDate value={facture.date} onChange={(e) => onChange({ date: e.target.value })} />
          </Champ>
        </div>
      </div>

      {/* Tableau des lignes */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line-strong text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
                <th className="py-2">Désignation</th>
                <th className="w-20 py-2">Qté</th>
                <th className="w-28 py-2">P.U.</th>
                <th className="w-28 py-2">Total</th>
                <th className="w-9" />
              </tr>
            </thead>
            <tbody>
              {facture.lignes.map((ligne) => (
                <LigneFacture
                  key={ligne.id}
                  ligne={ligne}
                  onChange={(patch) => modifierLigne(ligne.id, patch)}
                  onSupprimer={() => supprimerLigne(ligne.id)}
                  suppressionPossible={facture.lignes.length > 1}
                />
              ))}
            </tbody>
          </table>
        </div>
        <Button variante="discret" taille="sm" icone={Plus} onClick={ajouterLigne} className="mt-3">
          Ajouter une ligne
        </Button>
      </div>

      {/* Total général */}
      <div className="flex items-center justify-between rounded-2xl bg-ice-950 px-5 py-4 text-white">
        <span className="text-sm font-medium text-ice-200">Total général</span>
        <span className="tnum text-xl font-bold">
          {formaterMontant(totalFacture(facture))} {ENTREPRISE.devise}
        </span>
      </div>

      {/* Montant en lettres */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-ink-500">Montant en lettres</span>
          {!facture.montantLettresAuto && (
            <button
              type="button"
              onClick={onRegenererMontantLettres}
              className="inline-flex items-center gap-1 text-xs font-medium text-ice-800 hover:text-ice-900"
            >
              <RotateCcw size={12} /> Régénérer
            </button>
          )}
        </div>
        <ZoneTexte
          rows={2}
          value={facture.montantLettres}
          onChange={(e) => onChangeMontantLettres(e.target.value)}
          placeholder="Généré automatiquement à partir du total - modifiable"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button variante="primaire" icone={Download} onClick={() => genererPDFFacture(facture)}>
          Exporter en PDF
        </Button>
        <Button variante="secondaire" icone={MessageCircle} onClick={envoyerWhatsApp}>
          Message WhatsApp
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
        titre="Supprimer cette facture ?"
        message={`La facture ${facture.numero} sera définitivement supprimée. Cette action est irréversible.`}
        onAnnuler={() => setConfirmationSuppression(false)}
        onConfirmer={() => {
          setConfirmationSuppression(false);
          onSupprimer();
        }}
      />
    </div>
  );
}
