export const STATUTS = {
  brouillon: { label: "Brouillon", texte: "text-status-draft", fond: "bg-status-draft-bg" },
  envoye: { label: "Envoyé", texte: "text-status-sent", fond: "bg-status-sent-bg" },
  paye: { label: "Payé", texte: "text-status-paid", fond: "bg-status-paid-bg" },
};

export function StatusBadge({ statut }) {
  const info = STATUTS[statut] || STATUTS.brouillon;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${info.texte} ${info.fond}`}>
      {info.label}
    </span>
  );
}

export function StatusSelect({ statut, onChange }) {
  const info = STATUTS[statut] || STATUTS.brouillon;
  return (
    <div className="relative inline-flex items-center">
      <select
        value={statut}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none cursor-pointer rounded-full pl-3 pr-7 py-1.5 text-xs font-semibold border-0 ${info.texte} ${info.fond} focus:ring-2 focus:ring-ice-600 focus:outline-none`}
        aria-label="Statut du document"
      >
        {Object.entries(STATUTS).map(([valeur, { label }]) => (
          <option key={valeur} value={valeur}>
            {label}
          </option>
        ))}
      </select>
      {/* Chevron SVG visible sur tous les navigateurs y compris Android */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 ${info.texte}`}
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
