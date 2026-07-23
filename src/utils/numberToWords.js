// Conversion d'un nombre entier en toutes lettres françaises.
// Fonction pure, sans dépendance externe (le français a des règles
// irrégulières : 70 = soixante-dix, 80 = quatre-vingts, accords de "vingt"
// et "cent" au pluriel, etc. — tout est géré explicitement ci-dessous).

const UNITES = [
  "zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
  "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
  "dix-sept", "dix-huit", "dix-neuf",
];

const DIZAINES = [
  "", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt",
];

function deuxChiffres(n) {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;

  if (d === 7 || d === 9) {
    // soixante-dix (70-79), quatre-vingt-dix (90-99)
    const base = DIZAINES[d];
    const reste = 10 + u;
    const liaison = u === 1 && d === 7 ? " et " : "-";
    return u === 0 ? `${base}-dix` : `${base}${liaison}${UNITES[reste]}`;
  }

  if (u === 0) {
    // quatre-vingts prend un "s", vingt/trente/etc. non
    return d === 8 ? `${DIZAINES[d]}s` : DIZAINES[d];
  }

  if (u === 1 && d !== 8) {
    return `${DIZAINES[d]} et un`;
  }

  return `${DIZAINES[d]}-${UNITES[u]}`;
}

function troisChiffres(n, estDernierGroupe) {
  const c = Math.floor(n / 100);
  const reste = n % 100;
  let mots = "";

  if (c > 0) {
    // Orthographe traditionnelle (usage courant sur devis/factures/chèques) :
    // "cent" reste séparé par un espace, prend un "s" seulement au pluriel
    // et seulement quand il termine le nombre.
    mots += c === 1 ? "cent" : `${UNITES[c]} cent`;
    if (reste === 0 && c > 1) mots += "s";
    if (reste > 0) mots += " ";
  }

  if (reste > 0) {
    mots += deuxChiffres(reste);
  }

  return mots;
}

/**
 * Convertit un entier positif en lettres françaises.
 * @param {number} nombre
 * @returns {string}
 */
export function nombreEnLettres(nombre) {
  const n = Math.floor(Math.abs(Number(nombre) || 0));
  if (n === 0) return "zéro";

  const groupes = [
    { valeur: 1_000_000_000, singulier: "milliard", pluriel: "milliards" },
    { valeur: 1_000_000, singulier: "million", pluriel: "millions" },
    { valeur: 1_000, singulier: "mille", pluriel: "mille" },
    { valeur: 1, singulier: "", pluriel: "" },
  ];

  let reste = n;
  const parties = [];

  for (const g of groupes) {
    const quotient = Math.floor(reste / g.valeur);
    reste %= g.valeur;
    if (quotient === 0) continue;

    if (g.valeur === 1) {
      parties.push(troisChiffres(quotient, true));
    } else if (g.valeur === 1000) {
      // "mille" est invariable et ne prend jamais de "un" devant
      parties.push(quotient === 1 ? "mille" : `${troisChiffres(quotient, false)} mille`);
    } else {
      const mot = quotient === 1 ? g.singulier : g.pluriel;
      parties.push(`${troisChiffres(quotient, false)} ${mot}`);
    }
  }

  return parties.join(" ").replace(/\s+/g, " ").trim();
}

/**
 * Génère la phrase complète "Montant en lettres" pour un total donné,
 * avec la devise de l'entreprise (ex. "francs CFA").
 * @param {number} montant
 * @param {string} devise
 */
export function montantEnLettres(montant, devise = "francs CFA") {
  const entier = Math.floor(Math.abs(Number(montant) || 0));
  const mots = nombreEnLettres(entier);
  const phrase = `${mots.charAt(0).toUpperCase()}${mots.slice(1)} ${devise}`;
  return phrase;
}
