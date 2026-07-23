import { useEffect, useRef, useState } from "react";

/**
 * Hook générique : synchronise un état React avec localStorage.
 * Auto-sauvegarde à chaque changement, aucune action de l'utilisateur requise.
 * @param {string} cle
 * @param {*} valeurParDefaut
 */
export function useLocalStorage(cle, valeurParDefaut) {
  const [valeur, setValeur] = useState(() => {
    try {
      const brut = window.localStorage.getItem(cle);
      return brut ? JSON.parse(brut) : valeurParDefaut;
    } catch {
      return valeurParDefaut;
    }
  });

  // Évite d'écrire dans localStorage lors du tout premier rendu.
  const premierRendu = useRef(true);

  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    try {
      window.localStorage.setItem(cle, JSON.stringify(valeur));
    } catch (erreur) {
      console.error("Échec de la sauvegarde locale :", erreur);
    }
  }, [cle, valeur]);

  return [valeur, setValeur];
}
