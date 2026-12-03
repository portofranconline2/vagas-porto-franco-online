import Image from "next/image";
import Link from "next/link";
import { assetUrl } from "@/lib/base-path";
import { InstagramLink } from "@/components/InstagramLink";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Vagas Porto Franco Online — página inicial">
          <Image src={assetUrl("/brand/logo-oficial-simbolo.png")} alt="" width={36} height={36} className="h-9 w-9 object-contain" priority />
          <span className="text-sm font-bold leading-tight text-brand-blue-dark sm:text-base">
            Vagas Porto Franco
            <span className="block text-xs font-medium text-muted">Online</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="flex items-center gap-1 text-sm font-medium sm:gap-3">
          <span className="hidden sm:inline-flex"><InstagramLink mostrarHandle={false} /></span>
          <Link href="/vagas" className="rounded-lg px-3 py-2 text-ink hover:bg-surface">
            Vagas
          </Link>
          <Link
            href="/empresa/cadastro"
            className="hidden rounded-lg px-3 py-2 text-ink hover:bg-surface sm:inline-block"
          >
            Para empresas
          </Link>
          <Link
            href="/entrar"
            className="rounded-lg bg-brand-blue px-3 py-2 text-white shadow-sm hover:bg-brand-blue-dark"
          >
            Entrar
          </Link>
        </nav>
      </div>
    </header>
  );
}
