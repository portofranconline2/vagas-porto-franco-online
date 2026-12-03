/** Perfil oficial do Porto Franco Online no Instagram. */
export const INSTAGRAM_URL = "https://www.instagram.com/portofranco.online/";
export const INSTAGRAM_HANDLE = "@portofranco.online";

/** Ícone de Instagram com degradê da marca (azul para verde). */
export function InstagramIcone({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Link para o Instagram, com ícone e o @ da marca. */
export function InstagramLink({ className = "", mostrarHandle = true }: { className?: string; mostrarHandle?: boolean }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
      className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-green px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:scale-[1.03] hover:shadow-md ${className}`}
    >
      <InstagramIcone />
      {mostrarHandle && <span>{INSTAGRAM_HANDLE}</span>}
    </a>
  );
}
