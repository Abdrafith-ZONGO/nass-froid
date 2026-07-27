import { useCallback, useEffect, useState } from "react";
import { FilePlus2, Receipt } from "lucide-react";
import { Header } from "./components/layout/Header";
import { Navigation } from "./components/layout/Navigation";
import { DevisForm } from "./components/devis/DevisForm";
import { FactureForm } from "./components/facture/FactureForm";
import { HistoriqueList } from "./components/historique/HistoriqueList";
import { EmptyState } from "./components/ui/EmptyState";
import { Button } from "./components/ui/Button";
import { ToastSauvegarde } from "./components/ui/ToastSauvegarde";
import { useDocuments } from "./hooks/useDocuments";

// Lit la vue initiale depuis l'URL hash (ex: #devis, #facture, #historique)
function lireVueDepuisHash() {
  const vues = ["devis", "facture", "historique"];
  const hash = window.location.hash.replace("#", "");
  return vues.includes(hash) ? hash : "historique";
}

export default function App() {
  const {
    donnees,
    toutesLesCartes,
    creerDevis,
    creerFacture,
    mettreAJourDevis,
    mettreAJourFacture,
    modifierMontantLettresManuellement,
    regenererMontantLettres,
    supprimerDevis,
    supprimerFacture,
    dupliquerDevis,
    dupliquerFacture,
    remplacerToutesLesDonnees,
  } = useDocuments();

  const [vueActive, setVueActiveState] = useState(lireVueDepuisHash);
  const [devisActifId, setDevisActifId] = useState(null);
  const [factureActiveId, setFactureActiveId] = useState(null);

  const devisActif = donnees.devis.find((d) => d.id === devisActifId) || null;
  const factureActive = donnees.factures.find((f) => f.id === factureActiveId) || null;

  // Synchronise l'URL hash avec la vue active (permet le bouton Retour natif du téléphone)
  const setVueActive = useCallback((vue) => {
    setVueActiveState(vue);
    window.history.pushState({ vue }, "", `#${vue}`);
  }, []);

  // Écoute le bouton Retour du navigateur/téléphone
  useEffect(() => {
    const gererPopstate = () => {
      setVueActiveState(lireVueDepuisHash());
    };
    window.addEventListener("popstate", gererPopstate);
    return () => window.removeEventListener("popstate", gererPopstate);
  }, []);

  // Synchronise le hash initial au montage
  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState({ vue: "historique" }, "", "#historique");
    }
  }, []);

  const ouvrirDocument = useCallback((doc) => {
    if (doc.type === "devis") {
      setDevisActifId(doc.id);
      setVueActive("devis");
    } else {
      setFactureActiveId(doc.id);
      setVueActive("facture");
    }
  }, [setVueActive]);

  const nouveauDevis = useCallback(() => {
    const d = creerDevis();
    setDevisActifId(d.id);
    return d;
  }, [creerDevis]);

  const nouvelleFacture = useCallback(() => {
    const f = creerFacture();
    setFactureActiveId(f.id);
    return f;
  }, [creerFacture]);

  const dupliquerEtOuvrir = useCallback((doc) => {
    const copie = doc.type === "devis" ? dupliquerDevis(doc.id) : dupliquerFacture(doc.id);
    if (copie) ouvrirDocument(copie);
  }, [dupliquerDevis, dupliquerFacture, ouvrirDocument]);

  const supprimerDepuisHistorique = useCallback((doc) => {
    if (doc.type === "devis") {
      if (devisActifId === doc.id) setDevisActifId(null);
      supprimerDevis(doc.id);
    } else {
      if (factureActiveId === doc.id) setFactureActiveId(null);
      supprimerFacture(doc.id);
    }
  }, [devisActifId, factureActiveId, supprimerDevis, supprimerFacture]);

  return (
    <div className="min-h-screen bg-frost-50 pb-16 sm:pb-0">
      <Header />
      <Navigation vueActive={vueActive} onChangerVue={setVueActive} />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
        {vueActive === "devis" &&
          (devisActif ? (
            <DevisForm
              devis={devisActif}
              onChange={(patch) => mettreAJourDevis(devisActif.id, patch)}
              onDupliquer={() => dupliquerEtOuvrir(devisActif)}
              onSupprimer={() => {
                setDevisActifId(null);
                supprimerDevis(devisActif.id);
                setVueActive("historique");
              }}
            />
          ) : (
            <EmptyState
              icone={FilePlus2}
              titre="Aucun devis ouvert"
              message="Créez un nouveau devis ou ouvrez-en un depuis l'historique."
              action={
                <Button icone={FilePlus2} onClick={() => { nouveauDevis(); }}>
                  Créer un nouveau devis
                </Button>
              }
            />
          ))}

        {vueActive === "facture" &&
          (factureActive ? (
            <FactureForm
              facture={factureActive}
              onChange={(patch) => mettreAJourFacture(factureActive.id, patch)}
              onChangeMontantLettres={(texte) => modifierMontantLettresManuellement(factureActive.id, texte)}
              onRegenererMontantLettres={() => regenererMontantLettres(factureActive.id)}
              onDupliquer={() => dupliquerEtOuvrir(factureActive)}
              onSupprimer={() => {
                setFactureActiveId(null);
                supprimerFacture(factureActive.id);
                setVueActive("historique");
              }}
            />
          ) : (
            <EmptyState
              icone={Receipt}
              titre="Aucune facture ouverte"
              message="Créez une nouvelle facture ou ouvrez-en une depuis l'historique."
              action={
                <Button icone={Receipt} onClick={() => { nouvelleFacture(); }}>
                  Créer une nouvelle facture
                </Button>
              }
            />
          ))}

        {vueActive === "historique" && (
          <HistoriqueList
            cartes={toutesLesCartes}
            donnees={donnees}
            onOuvrir={ouvrirDocument}
            onDupliquer={dupliquerEtOuvrir}
            onSupprimer={supprimerDepuisHistorique}
            onImporter={remplacerToutesLesDonnees}
            onNouveauDevis={() => {
              nouveauDevis();
              setVueActive("devis");
            }}
            onNouvelleFacture={() => {
              nouvelleFacture();
              setVueActive("facture");
            }}
          />
        )}
      </main>

      {/* Toast "Sauvegardé" + erreur stockage plein */}
      <ToastSauvegarde />
    </div>
  );
}
