import { useState } from "react";
import { FilePlus2, Receipt } from "lucide-react";
import { Header } from "./components/layout/Header";
import { Navigation } from "./components/layout/Navigation";
import { DevisForm } from "./components/devis/DevisForm";
import { FactureForm } from "./components/facture/FactureForm";
import { HistoriqueList } from "./components/historique/HistoriqueList";
import { EmptyState } from "./components/ui/EmptyState";
import { Button } from "./components/ui/Button";
import { useDocuments } from "./hooks/useDocuments";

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

  const [vueActive, setVueActive] = useState("historique");
  const [devisActifId, setDevisActifId] = useState(null);
  const [factureActiveId, setFactureActiveId] = useState(null);

  const devisActif = donnees.devis.find((d) => d.id === devisActifId) || null;
  const factureActive = donnees.factures.find((f) => f.id === factureActiveId) || null;

  const ouvrirDocument = (doc) => {
    if (doc.type === "devis") {
      setDevisActifId(doc.id);
      setVueActive("devis");
    } else {
      setFactureActiveId(doc.id);
      setVueActive("facture");
    }
  };

  const nouveauDevis = () => setDevisActifId(creerDevis().id);
  const nouvelleFacture = () => setFactureActiveId(creerFacture().id);

  const dupliquerEtOuvrir = (doc) => {
    const copie = doc.type === "devis" ? dupliquerDevis(doc.id) : dupliquerFacture(doc.id);
    if (copie) ouvrirDocument(copie);
  };

  const supprimerDepuisHistorique = (doc) => {
    if (doc.type === "devis") {
      if (devisActifId === doc.id) setDevisActifId(null);
      supprimerDevis(doc.id);
    } else {
      if (factureActiveId === doc.id) setFactureActiveId(null);
      supprimerFacture(doc.id);
    }
  };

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
              }}
            />
          ) : (
            <EmptyState
              icone={FilePlus2}
              titre="Aucun devis ouvert"
              message="Créez un nouveau devis ou ouvrez-en un depuis l'historique."
              action={
                <Button icone={FilePlus2} onClick={nouveauDevis}>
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
              }}
            />
          ) : (
            <EmptyState
              icone={Receipt}
              titre="Aucune facture ouverte"
              message="Créez une nouvelle facture ou ouvrez-en une depuis l'historique."
              action={
                <Button icone={Receipt} onClick={nouvelleFacture}>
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
    </div>
  );
}
