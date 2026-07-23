// Calculs des sous-totaux et totaux pour devis et factures.
// Toutes les fonctions sont pures : elles ne modifient jamais les objets reçus.

const nombre = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Sous-total d'une étape de devis = somme des prix de ses lignes. */
export function sousTotalEtape(etape) {
  return (etape.lignes || []).reduce((somme, l) => somme + nombre(l.prix), 0);
}

/** Total général d'un devis = somme des sous-totaux de toutes les étapes. */
export function totalDevis(devis) {
  return (devis.etapes || []).reduce((somme, e) => somme + sousTotalEtape(e), 0);
}

/** Somme des avances saisies sur toutes les lignes du devis. */
export function totalAvancesDevis(devis) {
  return (devis.etapes || []).reduce(
    (somme, e) => somme + (e.lignes || []).reduce((s, l) => s + nombre(l.avance), 0),
    0
  );
}

/** Somme des soldes saisis sur toutes les lignes du devis. */
export function totalSoldesDevis(devis) {
  return (devis.etapes || []).reduce(
    (somme, e) => somme + (e.lignes || []).reduce((s, l) => s + nombre(l.solde), 0),
    0
  );
}

/** Total d'une ligne de facture = quantité × prix unitaire. */
export function totalLigneFacture(ligne) {
  return nombre(ligne.qte) * nombre(ligne.pu);
}

/** Total général d'une facture = somme des lignes (qté × p.u.). */
export function totalFacture(facture) {
  return (facture.lignes || []).reduce((somme, l) => somme + totalLigneFacture(l), 0);
}

/** Montant total, quel que soit le type de document (pour l'historique). */
export function montantDocument(doc) {
  return doc.type === "devis" ? totalDevis(doc) : totalFacture(doc);
}

/** Formatage d'un nombre en séparateur d'espace, sans décimales (FCFA). */
export function formaterMontant(montant) {
  return nombre(montant)
    .toLocaleString("fr-FR", { maximumFractionDigits: 0 })
    .replace(/[\u202f\u00a0]/g, " ");
}

