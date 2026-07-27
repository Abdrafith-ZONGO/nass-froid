import { FileText, Receipt, History } from "lucide-react";

const ONGLETS = [
  { id: "devis", label: "Devis", icone: FileText },
  { id: "facture", label: "Facture", icone: Receipt },
  { id: "historique", label: "Historique", icone: History },
];

export function Navigation({ vueActive, onChangerVue }) {
  return (
    <>
      {/* Desktop / tablette : onglets sous l'en-tête */}
      <nav className="hidden sm:block sticky top-[57px] z-20 border-b border-line bg-frost-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 px-4 sm:px-6">
          {ONGLETS.map(({ id, label, icone: Icone }) => {
            const actif = vueActive === id;
            return (
              <button
                key={id}
                onClick={() => onChangerVue(id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                  actif
                    ? "border-ice-800 text-ice-900"
                    : "border-transparent text-ink-500 hover:text-ink-900"
                }`}
              >
                <Icone size={16} strokeWidth={2.25} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile : barre de navigation basse, façon application native */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex max-w-4xl">
          {ONGLETS.map(({ id, label, icone: Icone }) => {
            const actif = vueActive === id;
            return (
              <button
                key={id}
                onClick={() => onChangerVue(id)}
                className={`flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold transition-colors active:scale-95 ${
                  actif ? "text-ice-800" : "text-ink-300"
                }`}
              >
                <span className={`relative flex items-center justify-center h-8 w-8 rounded-xl transition-colors ${actif ? "bg-ice-100" : ""}`}>
                  <Icone size={21} strokeWidth={actif ? 2.5 : 1.8} />
                  {actif && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-ice-800" />
                  )}
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
