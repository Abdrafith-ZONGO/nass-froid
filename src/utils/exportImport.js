// Export / import de toutes les données de l'application au format JSON.
// Permet à l'artisan de changer de téléphone/PC sans perdre son historique.

/**
 * Déclenche le téléchargement d'un fichier JSON contenant toutes les données.
 * @param {object} donnees
 */
export function exporterJSON(donnees) {
  const contenu = JSON.stringify(donnees, null, 2);
  const blob = new Blob([contenu], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const date = new Date().toISOString().slice(0, 10);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `devis-factures-sauvegarde-${date}.json`;
  document.body.appendChild(lien);
  lien.click();
  document.body.removeChild(lien);
  URL.revokeObjectURL(url);
}

/**
 * Lit un fichier JSON sélectionné par l'utilisateur et retourne les données parsées.
 * Valide la présence des clés attendues avant de les retourner.
 * @param {File} fichier
 * @returns {Promise<object>}
 */
export function importerJSON(fichier) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();

    lecteur.onload = () => {
      try {
        const donnees = JSON.parse(lecteur.result);
        const structureValide =
          donnees &&
          typeof donnees === "object" &&
          Array.isArray(donnees.devis) &&
          Array.isArray(donnees.factures) &&
          typeof donnees.compteurs === "object";

        if (!structureValide) {
          reject(new Error("Ce fichier ne semble pas être une sauvegarde valide de l'application."));
          return;
        }

        resolve(donnees);
      } catch {
        reject(new Error("Impossible de lire ce fichier. Vérifiez qu'il s'agit bien d'un fichier de sauvegarde valide."));
      }
    };

    lecteur.onerror = () => reject(new Error("La lecture du fichier a échoué."));
    lecteur.readAsText(fichier);
  });
}
