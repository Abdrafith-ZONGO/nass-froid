import { Search } from "lucide-react";

export function SearchBar({ valeur, onChange }) {
  return (
    <div className="relative">
      <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
      <input
        type="search"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Rechercher un client ou un numéro..."
        className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-3 text-base sm:text-sm text-ink-900 placeholder:text-ink-300 focus:border-ice-600 focus:ring-2 focus:ring-ice-100 focus:outline-none"
      />
    </div>
  );
}
