import { useCallback, useDeferredValue, useMemo, useRef, useState } from "react";
import { Download, FilePlus2, FileText, FolderOpen, Receipt, Upload, Wallet } from "lucide-react";
import { SearchBar } from "./SearchBar";
import { DocumentCard } from "./DocumentCard";
import { EmptyState } from "../ui/EmptyState";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { exporterJSON, importerJSON } from "../../utils/exportImport";
import { totalDevis, totalFacture, formaterMontant } from "../../utils/calculations";
import { ENTREPRISE } from "../../data/entreprise";

export function HistoriqueList({
  cartes,
  donnees,
  onOuvrir,
  onDupliquer,
  onSupprimer,
  onImporter,
  onNouveauDevis,
  onNouvelleFacture,
}) {
  const [recherche, setRecherche] = useState("");
  const [filtreType, setFiltreType] = useState("tous");
  const [erreurImport, setErreurImport] = useState("");
  const [confirmationImport, setConfirmationImport] = useState(null);
  const inputFichierRef = useRef(null);

  // useDeferredValue : la recherche/filtre ne bloque jamais le thread principal.
  // L'UI reste réactive même si le filtrage prend quelques ms sur un grand historique.
  const rechercheDeferred = useDeferredValue(recherche);
  const filtreTypeDeferred = useDeferredValue(filtreType);

  // Calcul des métriques KPI pour le tableau de bord
  const stats = useMemo(() => {
    let devisTotal = 0;
    (donnees?.devis || []).forEach((d) => { devisTotal += totalDevis(d); });
    let facturesTotal = 0;
    (donnees?.factures || []).forEach((f) => { facturesTotal += totalFacture(f); });
    return {
      devisCount: donnees?.devis?.length || 0,
      devisTotal,
      facturesCount: donnees?.factures?.length || 0,
      facturesTotal,
      caTotal: devisTotal + facturesTotal,
    };
  }, [donnees]);

  const cartesFiltrees = useMemo(() => {
    let resultat = cartes;
    if (filtreTypeDeferred !== "tous") {
      resultat = resultat.filter((c) => c.type === filtreTypeDeferred);
    }
    const terme = rechercheDeferred.trim().toLowerCase();
    if (terme) {
      resultat = resultat.filter(
        (c) => c.client?.toLowerCase().includes(terme) || c.numero?.toLowerCase().includes(terme)
      );
    }
    return resultat;
  }, [cartes, rechercheDeferred, filtreTypeDeferred]);

  // Indicateur de recherche en attente (quand deferred != immédiat)
  const enAttenteRecherche = recherche !== rechercheDeferred;

  const gererSelectionFichier = useCallback((e) => {
    const fichier = e.target.files?.[0];
    e.target.value = "";
    if (!fichier) return;
    importerJSON(fichier)
      .then((nouvellesDonnees) => setConfirmationImport(nouvellesDonnees))
      .catch((erreur) => setErreurImport(erreur.message));
  }, []);

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* En-tête et boutons d'action rapide */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink-900">Tableau de bord & Historique</h2>
          <p className="text-xs sm:text-sm text-ink-500">Gérez vos devis, factures et statistiques d'activité</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button icone={FilePlus2} onClick={onNouveauDevis}>
            Nouveau devis
          </Button>
          <Button variante="secondaire" icone={Receipt} onClick={onNouvelleFacture}>
            Nouvelle facture
          </Button>
        </div>
      </div>

      {/* Cartes Métriques / KPI Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ice-100 text-ice-800">
            <FileText size={20} />
          </div>
          <div>
            <span className="text-xs font-medium text-ink-500">Devis ({stats.devisCount})</span>
            <p className="tnum text-lg font-bold text-ink-900 leading-snug">
              {formaterMontant(stats.devisTotal)} <span className="text-xs font-normal text-ink-500">{ENTREPRISE.devise}</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <Receipt size={20} />
          </div>
          <div>
            <span className="text-xs font-medium text-ink-500">Factures ({stats.facturesCount})</span>
            <p className="tnum text-lg font-bold text-ink-900 leading-snug">
              {formaterMontant(stats.facturesTotal)} <span className="text-xs font-normal text-ink-500">{ENTREPRISE.devise}</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Wallet size={20} />
          </div>
          <div>
            <span className="text-xs font-medium text-ink-500">Total cumulé</span>
            <p className="tnum text-lg font-bold text-ink-900 leading-snug">
              {formaterMontant(stats.caTotal)} <span className="text-xs font-normal text-ink-500">{ENTREPRISE.devise}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Barre de Recherche et Filtres par type */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex-1 relative">
          <SearchBar valeur={recherche} onChange={setRecherche} />
          {enAttenteRecherche && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-ice-600 border-t-transparent animate-spin" />
          )}
        </div>
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-line shrink-0">
          {[
            { id: "tous", label: `Tous (${cartes.length})` },
            { id: "devis", label: `Devis (${stats.devisCount})` },
            { id: "facture", label: `Factures (${stats.facturesCount})` },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFiltreType(id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filtreType === id ? "bg-ice-800 text-white" : "text-ink-500 hover:text-ink-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des cartes de documents */}
      {cartesFiltrees.length === 0 ? (
        <EmptyState
          icone={FolderOpen}
          titre={cartes.length === 0 ? "Aucun document pour l'instant" : "Aucun résultat"}
          message={
            cartes.length === 0
              ? "Vos devis et factures apparaîtront ici automatiquement."
              : "Essayez un autre nom de client ou un autre numéro."
          }
        />
      ) : (
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 transition-opacity duration-150 ${
            enAttenteRecherche ? "opacity-60" : "opacity-100"
          }`}
        >
          {cartesFiltrees.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              onOuvrir={() => onOuvrir(doc)}
              onDupliquer={() => onDupliquer(doc)}
              onSupprimer={() => onSupprimer(doc)}
            />
          ))}
        </div>
      )}

      {/* Sauvegarde des données */}
      <div className="mt-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
        <p className="text-sm font-semibold text-ink-900">Sauvegarde de vos données</p>
        <p className="mt-1 text-sm text-ink-500">
          Toutes vos données restent enregistrées en sécurité sur cet appareil. Exportez une sauvegarde régulièrement pour ne rien perdre ou pour la transférer sur un autre appareil.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variante="secondaire" icone={Download} onClick={() => exporterJSON(donnees)}>
            Exporter la sauvegarde
          </Button>
          <Button variante="secondaire" icone={Upload} onClick={() => inputFichierRef.current?.click()}>
            Restaurer une sauvegarde
          </Button>
          <input ref={inputFichierRef} type="file" accept=".json" hidden onChange={gererSelectionFichier} />
        </div>
        {erreurImport && <p className="mt-2 text-sm text-red-600">{erreurImport}</p>}
      </div>

      <ConfirmDialog
        ouvert={!!confirmationImport}
        titre="Remplacer toutes les données ?"
        message="L'import va remplacer tous les devis et factures actuellement enregistrés sur cet appareil par le contenu du fichier. Cette action est irréversible."
        texteConfirmer="Importer et remplacer"
        onAnnuler={() => setConfirmationImport(null)}
        onConfirmer={() => {
          onImporter(confirmationImport);
          setConfirmationImport(null);
        }}
      />
    </div>
  );
}
