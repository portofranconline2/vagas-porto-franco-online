import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Regras de uso do portal Vagas Porto Franco Online.",
  alternates: { canonical: "/termos" },
};

export default function TermosPage() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-3xl font-extrabold text-ink">Termos de Uso</h1>

      <h2 className="text-xl font-bold text-ink">1. Sobre o portal</h2>
      <p>O Vagas Porto Franco Online conecta candidatos e empresas de Porto Franco e região. O portal não contrata ninguém diretamente.</p>

      <h2 className="text-xl font-bold text-ink">2. Vagas e empresas</h2>
      <p>As vagas são publicadas por empresas e só ficam visíveis após análise da equipe. A responsabilidade pelo conteúdo da vaga e pelo processo seletivo é da empresa.</p>

      <h2 className="text-xl font-bold text-ink">3. Condutas proibidas</h2>
      <p>É proibido publicar vagas falsas, cobrar taxas de candidatos, usar dados de terceiros e publicar conteúdo ofensivo ou discriminatório. Denúncias são analisadas pela equipe.</p>

      <h2 className="text-xl font-bold text-ink">4. Contas</h2>
      <p>Você é responsável pelas informações da sua conta e pelo sigilo da sua senha. Podemos suspender contas que descumpram estes termos.</p>

      <h2 className="text-xl font-bold text-ink">5. Alterações</h2>
      <p>Estes termos podem ser atualizados. Esta é uma versão inicial e deve ser revisada pelo responsável legal antes do lançamento público.</p>
    </article>
  );
}
