export function Champ({ label, className = "", children }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-xs font-medium text-ink-500 uppercase tracking-wide">{label}</span>}
      {children}
    </label>
  );
}

const classesBase =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-base sm:text-sm text-ink-900 placeholder:text-ink-300 transition-colors focus:border-ice-600 focus:ring-2 focus:ring-ice-100 focus:outline-none";

export function InputTexte({ className = "", ...props }) {
  return (
    <input
      type="text"
      className={`${classesBase} ${className}`}
      // Désactive la correction automatique iOS/Android sur les champs de texte métier
      autoCorrect="off"
      spellCheck={false}
      {...props}
    />
  );
}

export function InputNombre({ className = "", ...props }) {
  return (
    <input
      // type="text" + inputMode="decimal" = clavier numérique sur iOS et Android
      // sans les comportements bizarres de type="number" (flèches, validation, step)
      type="text"
      inputMode="decimal"
      pattern="[0-9]*\.?[0-9]*"
      className={`${classesBase} tnum text-right ${className}`}
      autoCorrect="off"
      autoComplete="off"
      spellCheck={false}
      onFocus={(e) => e.target.select()}
      // Convertit la valeur texte en nombre au onChange si valueAsNumber est attendu
      onChange={(e) => {
        const val = e.target.value.replace(",", ".");
        if (props.onChange) {
          // Simule valueAsNumber pour compatibilité avec le code existant
          const synth = Object.assign({}, e, {
            target: Object.assign({}, e.target, {
              value: val,
              valueAsNumber: val === "" ? 0 : Number(val),
            }),
          });
          props.onChange(synth);
        }
      }}
      {...(({ onChange: _ignored, ...rest }) => rest)(props)}
    />
  );
}

export function InputDate({ className = "", ...props }) {
  return <input type="date" className={`${classesBase} tnum ${className}`} {...props} />;
}

export function ZoneTexte({ className = "", ...props }) {
  return <textarea className={`${classesBase} resize-none ${className}`} {...props} />;
}
