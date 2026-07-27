const VARIANTES = {
  primaire: "bg-ice-800 text-white hover:bg-ice-900 active:bg-ice-950 shadow-sm shadow-ice-900/10",
  secondaire: "bg-white text-ink-700 border border-line-strong hover:bg-frost-100 shadow-sm",
  discret: "bg-transparent text-ink-500 hover:bg-frost-100 hover:text-ink-900",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm shadow-red-600/15",
  dangerDiscret: "bg-transparent text-red-600 hover:bg-red-50 border border-red-200",
};

const TAILLES = {
  sm: "text-sm px-2.5 py-1.5 gap-1.5",
  md: "text-sm px-3.5 py-2.5 gap-2",
  lg: "text-base px-5 py-3 gap-2",
};

export function Button({
  children,
  variante = "primaire",
  taille = "md",
  icone: Icone,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none ${VARIANTES[variante]} ${TAILLES[taille]} ${className}`}
      {...props}
    >
      {Icone && (
        <Icone
          size={taille === "lg" ? 20 : 16}
          strokeWidth={2.25}
          className={Icone.displayName === "Loader2" ? "animate-spin" : ""}
        />
      )}
      {children}
    </button>
  );
}
