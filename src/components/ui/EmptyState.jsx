export function EmptyState({ icone: Icone, titre, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-16 text-center">
      {Icone && (
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ice-100 text-ice-800">
          <Icone size={26} strokeWidth={1.75} />
        </div>
      )}
      <div>
        <p className="font-semibold text-ink-900">{titre}</p>
        {message && <p className="mt-1 text-sm text-ink-500 max-w-xs">{message}</p>}
      </div>
      {action}
    </div>
  );
}
