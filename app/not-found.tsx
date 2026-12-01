import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-dark">Erro 404</p>
      <h1 className="text-3xl font-extrabold text-ink">Página não encontrada</h1>
      <p className="max-w-md text-muted">A vaga ou página que você procura não existe ou não está mais disponível.</p>
      <Link href="/vagas" className="mt-2 rounded-xl bg-brand-blue px-5 py-3 font-semibold text-white hover:bg-brand-blue-dark">
        Ver vagas abertas
      </Link>
    </div>
  );
}
