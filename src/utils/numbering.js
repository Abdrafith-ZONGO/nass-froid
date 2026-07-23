// Génération des numéros de documents : DEV-2026-001, FAC-2026-001...
// Le compteur repart à 001 chaque année, par type de document.

const PREFIXES = {
  devis: "DEV",
  facture: "FAC",
};

/**
 * Calcule le prochain numéro pour un type de document donné et met à jour
 * l'objet compteurs (muté directement, l'appelant doit persister le résultat).
 * @param {object} compteurs - ex. { devis: { 2026: 3 }, facture: { 2026: 1 } }
 * @param {'devis'|'facture'} type
 * @param {number} [annee] - par défaut l'année en cours
 * @returns {{ numero: string, compteurs: object }}
 */
export function genererNumero(compteurs, type, annee = new Date().getFullYear()) {
  const compteursMaj = {
    ...compteurs,
    [type]: { ...(compteurs[type] || {}) },
  };

  const dernier = compteursMaj[type][annee] || 0;
  const prochain = dernier + 1;
  compteursMaj[type][annee] = prochain;

  const numero = `${PREFIXES[type]}-${annee}-${String(prochain).padStart(3, "0")}`;

  return { numero, compteurs: compteursMaj };
}
