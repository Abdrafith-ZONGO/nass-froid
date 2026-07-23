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
    <select
      value={statut}
      onChange={(e) => onChange(e.target.value)}
      className={`appearance-none cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold border-0 ${info.texte} ${info.fond} focus:ring-2 focus:ring-ice-600`}
    >
      {Object.entries(STATUTS).map(([valeur, { label }]) => (
        <option key={valeur} value={valeur}>
          {label}
        </option>
      ))}
    </select>
  );
}
