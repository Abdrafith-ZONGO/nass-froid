import { useEffect } from "react";
import { ENTREPRISE } from "../../data/entreprise";
import { Maximize2, X, Phone, MapPin } from "lucide-react";
import { useState } from "react";

export function Header() {
  const [modalLogoOuvert, setModalLogoOuvert] = useState(false);

  // Fermer la modal logo avec Escape
  useEffect(() => {
    if (!modalLogoOuvert) return;
    const fn = (e) => { if (e.key === "Escape") setModalLogoOuvert(false); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [modalLogoOuvert]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md transition-all">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            {/* Logo cliquable */}
            <button
              type="button"
              onClick={() => setModalLogoOuvert(true)}
              title="Voir le logo en grand"
              className="group relative flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm shadow-ice-950/10 ring-1 ring-line-strong transition-all hover:scale-105 hover:shadow-md hover:ring-ice-600 focus:outline-none active:scale-95"
            >
              <img
                src={ENTREPRISE.logo}
                alt={ENTREPRISE.nom}
                loading="eager"
                decoding="async"
                className="h-full w-full object-contain rounded-xl"
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-ice-950/0 transition-colors group-hover:bg-ice-950/20">
                <Maximize2 className="h-4 w-4 text-white opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </button>

            {/* Infos entreprise */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base sm:text-lg font-bold text-ink-900 leading-snug">
                  {ENTREPRISE.nom}
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-full bg-ice-100 px-2 py-0.5 text-[10px] font-semibold text-ice-900 border border-ice-200">
                  BF
                </span>
              </div>
              <p className="truncate text-xs sm:text-sm font-medium text-ink-500">
                {ENTREPRISE.activite}
              </p>
              <div className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-500 mt-1">
                <span className="flex items-center gap-1 font-medium text-ink-700">
                  <Phone className="h-3 w-3 text-ice-800 shrink-0" />
                  {ENTREPRISE.telephone}
                </span>
                <span className="text-ink-300">-</span>
                <span className="flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 text-ice-800 shrink-0" />
                  {ENTREPRISE.adresse}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Modal Agrandissement du Logo */}
      {modalLogoOuvert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          onClick={() => setModalLogoOuvert(false)}
          role="presentation"
        >
          <div
            className="relative max-w-md w-full rounded-2xl bg-white p-6 shadow-2xl border border-line flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              onClick={() => setModalLogoOuvert(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-frost-50 hover:bg-line transition-colors text-ink-500 hover:text-ink-900"
              title="Fermer"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 text-center">
              <h3 className="text-lg font-bold text-ink-900">{ENTREPRISE.nom}</h3>
              <p className="text-xs text-ink-500">Aperçu officiel du logo</p>
            </div>

            <div className="w-full max-w-[280px] aspect-square rounded-2xl bg-white p-4 shadow-inner border border-line flex items-center justify-center">
              <img
                src={ENTREPRISE.logo}
                alt={ENTREPRISE.nom}
                className="h-full w-full object-contain"
                loading="lazy"
                decoding="async"
              />
            </div>

            <p className="mt-4 text-xs text-ink-500 text-center">
              {ENTREPRISE.activite}
            </p>
          </div>
        </div>
      )}
    </>
  );
}