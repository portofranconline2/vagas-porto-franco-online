import Link from "next/link";

const EXEMPLOS = ["Auxiliar administrativo", "Vendedor", "Motorista", "Cozinheiro", "Atendente"];

/** Atalhos com buscas prontas: a pessoa vê exatamente o que pode digitar. */
export function ExampleChips() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-semibold text-white/90">Exemplos:</span>
      {EXEMPLOS.map((termo) => (
        <Link
          key={termo}
          href={`/vagas/?q=${encodeURIComponent(termo)}`}
          className="rounded-full bg-white/15 px-3 py-1 font-medium text-white transition hover:bg-white/30"
        >
          {termo}
        </Link>
      ))}
    </div>
  );
}
