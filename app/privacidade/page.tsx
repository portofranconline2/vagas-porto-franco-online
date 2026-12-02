import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Como o Vagas Porto Franco Online trata seus dados pessoais, em conformidade com a LGPD.",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <article className="prose-pf mx-auto flex max-w-3xl flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-3xl font-extrabold text-ink">Política de Privacidade</h1>
      <p className="text-sm text-muted">Esta política segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>

      <h2 className="text-xl font-bold text-ink">Quais dados coletamos</h2>
      <p>Coletamos apenas o necessário para cadastro, candidatura e contato: nome, e-mail, telefone, WhatsApp, cidade, currículo em PDF e informações profissionais que você decidir incluir.</p>

      <h2 className="text-xl font-bold text-ink">Para que usamos</h2>
      <p>Para criar sua conta, mostrar seu perfil às empresas nas candidaturas que você fizer, enviar notificações sobre suas candidaturas e melhorar o serviço.</p>

      <h2 className="text-xl font-bold text-ink">Quem vê seus dados</h2>
      <p>Seu currículo é privado: não fica público na internet. Ele só é visto por uma empresa quando você se candidata a uma vaga dela. Seus dados pessoais não são exibidos publicamente. As estatísticas do site são sempre agregadas. A equipe administradora pode abrir currículos e ver dados de contato dos candidatos para fins de seleção; cada acesso fica registrado.</p>
      <p>Nome e WhatsApp só são enviados a uma empresa quando você marca a autorização na candidatura daquela vaga. Você pode deixar de marcar, e nesse caso a empresa não recebe esses dados. Ao se candidatar, a autorização vale só para aquela vaga.</p>

      <h2 className="text-xl font-bold text-ink">Seus direitos</h2>
      <p>Você pode consultar, corrigir, exportar e excluir seus dados a qualquer momento, inclusive excluir sua conta. Solicitações podem ser feitas pelo canal de contato indicado no site.</p>

      <h2 className="text-xl font-bold text-ink">Segurança</h2>
      <p>Usamos controle de acesso por banco de dados (Row Level Security), arquivos privados para currículos, limite de tamanho e tipo de arquivo, e registro das ações administrativas.</p>

      <p className="text-sm text-muted">Esta é uma versão inicial do documento. Antes do lançamento público, deve ser revisada pelo responsável legal do Porto Franco Online.</p>
    </article>
  );
}
