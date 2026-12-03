import Image from "next/image";
import Link from "next/link";
import { assetUrl } from "@/lib/base-path";
import { InstagramLink } from "@/components/InstagramLink";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <Image src={assetUrl("/brand/logo-oficial.png")} alt="Porto Franco Online" width={136} height={89} unoptimized className="h-20 w-auto object-contain" />
          <p className="mt-3 font-bold text-brand-blue-dark">Vagas Porto Franco Online</p>
          <p className="mt-2 text-sm text-muted">Portal de empregos de Porto Franco e região.</p>
          <div className="mt-4"><InstagramLink /></div>
        </div>
        <nav aria-label="Rodapé" className="flex flex-col gap-2 text-sm">
          <Link href="/vagas" className="text-ink hover:underline">Buscar vagas</Link>
          <Link href="/empresa/cadastro" className="text-ink hover:underline">Cadastrar empresa</Link>
          <Link href="/cadastro" className="text-ink hover:underline">Cadastrar currículo</Link>
        </nav>
        <nav aria-label="Legal" className="flex flex-col gap-2 text-sm">
          <Link href="/privacidade" className="text-ink hover:underline">Política de Privacidade</Link>
          <Link href="/termos" className="text-ink hover:underline">Termos de Uso</Link>
        </nav>
      </div>
      <p className="border-t border-slate-100 px-4 py-4 text-center text-xs text-muted">
        © {year} Porto Franco Online. Todos os direitos reservados.
      </p>
    </footer>
  );
}
