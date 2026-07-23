export function Champ({ label, className = "", children }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-xs font-medium text-ink-500 uppercase tracking-wide">{label}</span>}
      {children}
    </label>
  );
}

const classesBase =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 transition-colors focus:border-ice-600 focus:ring-0";

export function InputTexte({ className = "", ...props }) {
  return <input type="text" className={`${classesBase} ${className}`} {...props} />;
}

export function InputNombre({ className = "", ...props }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      className={`${classesBase} tnum text-right ${className}`}
      onFocus={(e) => e.target.select()}
      {...props}
    />
  );
}

export function InputDate({ className = "", ...props }) {
  return <input type="date" className={`${classesBase} tnum ${className}`} {...props} />;
}

export function ZoneTexte({ className = "", ...props }) {
  return <textarea className={`${classesBase} resize-none ${className}`} {...props} />;
}
