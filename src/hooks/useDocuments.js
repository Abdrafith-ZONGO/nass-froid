import { useCallback, useMemo, useRef } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { genererNumero } from "../utils/numbering";
import { montantEnLettres } from "../utils/numberToWords";
import { totalFacture } from "../utils/calculations";
import { ENTREPRISE } from "../data/entreprise";

const CLE_STOCKAGE = "artisan-devis-factures-donnees";

const DONNEES_INITIALES = {
  compteurs: { devis: {}, facture: {} },
  devis: [],
  factures: [],
};

const genererId = () =>
  window.crypto?.randomUUID ? window.crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const dateAujourdhui = () => new Date().toISOString().slice(0, 10);

const libelleDevise = () => `francs ${ENTREPRISE.devise === "FCFA" ? "CFA" : ENTREPRISE.devise}`;

function nouvelleLigneDevis() {
  return { id: genererId(), description: "", prix: 0, avance: 0, solde: 0 };
}

function nouvelleEtape(nom = "") {
  return { id: genererId(), nom, lignes: [nouvelleLigneDevis()] };
}

function nouvelleLigneFacture() {
  return { id: genererId(), designation: "", qte: 1, pu: 0 };
}

/**
 * Hook central de gestion des données de l'application : devis, factures,
 * numérotation automatique, duplication, et persistance (via useLocalStorage).
 *
 * Important : tout ce qui n'est pas déterministe (génération d'ID, de numéro,
 * de date du jour) est calculé AVANT l'appel à setDonnees, jamais à l'intérieur
 * de la fonction de mise à jour d'état. Cela évite tout effet de bord dans le
 * updater (React peut l'invoquer plusieurs fois, notamment en StrictMode).
 */
export function useDocuments() {
  const [donnees, setDonnees] = useLocalStorage(CLE_STOCKAGE, DONNEES_INITIALES);

  // Miroir synchrone de `donnees`, pour lire l'état le plus frais possible
  // au moment d'un clic (évite les soucis de "stale closure" entre deux rendus).
  const donneesRef = useRef(donnees);
  donneesRef.current = donnees;

  // --- Création ---

  const creerDevis = useCallback(() => {
    const { numero, compteurs } = genererNumero(donneesRef.current.compteurs, "devis");
    const nouveauDevis = {
      id: genererId(),
      type: "devis",
      numero,
      client: "",
      adresseClient: "",
      date: dateAujourdhui(),
      statut: "brouillon",
      etapes: [nouvelleEtape("Étape 1")],
    };
    setDonnees((precedent) => ({ ...precedent, compteurs, devis: [nouveauDevis, ...precedent.devis] }));
    return nouveauDevis;
  }, [setDonnees]);

  const creerFacture = useCallback(() => {
    const { numero, compteurs } = genererNumero(donneesRef.current.compteurs, "facture");
    const nouvelleFactureDoc = {
      id: genererId(),
      type: "facture",
      numero,
      client: "",
      date: dateAujourdhui(),
      statut: "brouillon",
      lignes: [nouvelleLigneFacture()],
      montantLettres: "",
      montantLettresAuto: true,
    };
    setDonnees((precedent) => ({ ...precedent, compteurs, factures: [nouvelleFactureDoc, ...precedent.factures] }));
    return nouvelleFactureDoc;
  }, [setDonnees]);

  // --- Mise à jour ---

  const mettreAJourDevis = useCallback(
    (id, patch) => {
      setDonnees((precedent) => ({
        ...precedent,
        devis: precedent.devis.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      }));
    },
    [setDonnees]
  );

  const mettreAJourFacture = useCallback(
    (id, patch) => {
      setDonnees((precedent) => ({
        ...precedent,
        factures: precedent.factures.map((f) => {
          if (f.id !== id) return f;
          const maj = { ...f, ...patch };

          // Régénère le montant en lettres tant que l'artisan ne l'a pas
          // modifié manuellement (montantLettresAuto reste true).
          if (maj.montantLettresAuto && patch.lignes) {
            maj.montantLettres = montantEnLettres(totalFacture(maj), libelleDevise());
          }
          return maj;
        }),
      }));
    },
    [setDonnees]
  );

  // Appelé quand l'artisan tape lui-même dans le champ montant en lettres :
  // fige la valeur (elle ne sera plus régénérée automatiquement).
  const modifierMontantLettresManuellement = useCallback(
    (id, texte) => {
      setDonnees((precedent) => ({
        ...precedent,
        factures: precedent.factures.map((f) =>
          f.id === id ? { ...f, montantLettres: texte, montantLettresAuto: false } : f
        ),
      }));
    },
    [setDonnees]
  );

  const regenererMontantLettres = useCallback(
    (id) => {
      setDonnees((precedent) => ({
        ...precedent,
        factures: precedent.factures.map((f) =>
          f.id === id
            ? { ...f, montantLettresAuto: true, montantLettres: montantEnLettres(totalFacture(f), libelleDevise()) }
            : f
        ),
      }));
    },
    [setDonnees]
  );

  // --- Suppression ---

  const supprimerDevis = useCallback(
    (id) => setDonnees((precedent) => ({ ...precedent, devis: precedent.devis.filter((d) => d.id !== id) })),
    [setDonnees]
  );

  const supprimerFacture = useCallback(
    (id) => setDonnees((precedent) => ({ ...precedent, factures: precedent.factures.filter((f) => f.id !== id) })),
    [setDonnees]
  );

  // --- Duplication ---
  // Incrémente le numéro, vide le client, garde tout le reste (lignes, prix...).

  const dupliquerDevis = useCallback(
    (id) => {
      const original = donneesRef.current.devis.find((d) => d.id === id);
      if (!original) return null;

      const { numero, compteurs } = genererNumero(donneesRef.current.compteurs, "devis");
      const copie = {
        ...original,
        id: genererId(),
        numero,
        client: "",
        adresseClient: "",
        date: dateAujourdhui(),
        statut: "brouillon",
        etapes: original.etapes.map((e) => ({
          ...e,
          id: genererId(),
          lignes: e.lignes.map((l) => ({ ...l, id: genererId() })),
        })),
      };
      setDonnees((precedent) => ({ ...precedent, compteurs, devis: [copie, ...precedent.devis] }));
      return copie;
    },
    [setDonnees]
  );

  const dupliquerFacture = useCallback(
    (id) => {
      const original = donneesRef.current.factures.find((f) => f.id === id);
      if (!original) return null;

      const { numero, compteurs } = genererNumero(donneesRef.current.compteurs, "facture");
      const copie = {
        ...original,
        id: genererId(),
        numero,
        client: "",
        date: dateAujourdhui(),
        statut: "brouillon",
        lignes: original.lignes.map((l) => ({ ...l, id: genererId() })),
      };
      setDonnees((precedent) => ({ ...precedent, compteurs, factures: [copie, ...precedent.factures] }));
      return copie;
    },
    [setDonnees]
  );

  // --- Statut ---

  const changerStatutDevis = useCallback((id, statut) => mettreAJourDevis(id, { statut }), [mettreAJourDevis]);
  const changerStatutFacture = useCallback((id, statut) => mettreAJourFacture(id, { statut }), [mettreAJourFacture]);

  // --- Import / remplacement complet des données ---

  const remplacerToutesLesDonnees = useCallback((nouvellesDonnees) => setDonnees(nouvellesDonnees), [setDonnees]);

  // --- Vue combinée pour l'historique ---

  const toutesLesCartes = useMemo(() => {
    const cartesDevis = donnees.devis.map((d) => ({ ...d, type: "devis" }));
    const cartesFactures = donnees.factures.map((f) => ({ ...f, type: "facture" }));
    return [...cartesDevis, ...cartesFactures].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [donnees.devis, donnees.factures]);

  return {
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
    changerStatutDevis,
    changerStatutFacture,
    remplacerToutesLesDonnees,
  };
}
