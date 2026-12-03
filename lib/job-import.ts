import { CATEGORY_OPTIONS, CITY_OPTIONS } from "@/lib/reference";

/** Campos do formulário de vaga que podem ser preenchidos automaticamente a partir de um texto. */
export interface VagaExtraida {
  title?: string;
  categoria?: string;
  cidade?: string;
  contratacao?: string;
  modalidade?: string;
  salario_min?: string;
  salario_max?: string;
  vagas?: string;
  descricao?: string;
  responsabilidades?: string;
  requisitos?: string;
  beneficios?: string;
}

const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function contem(texto: string, palavra: string): boolean {
  return new RegExp(`(^|[^a-z])${palavra}([^a-z]|$)`).test(texto);
}

/** Converte "2.500,00" ou "1500" em número (texto com ponto decimal, como o formulário espera). */
function valorBrasileiro(bruto: string): string {
  const limpo = bruto.replace(/\./g, "").replace(",", ".");
  const numero = Number.parseFloat(limpo);
  return Number.isFinite(numero) ? String(numero) : "";
}

const TITULOS_SECAO: { chave: "responsabilidades" | "requisitos" | "beneficios"; padrao: RegExp }[] = [
  { chave: "responsabilidades", padrao: /^(responsabilidades|atividades|o que voce fara|o que fara)/ },
  { chave: "requisitos", padrao: /^(requisitos|exigencias|o que procuramos|qualificacoes|perfil)/ },
  { chave: "beneficios", padrao: /^(beneficios|oferecemos|vantagens)/ },
];

/**
 * Lê o texto de um anúncio (digitado, colado ou vindo de uma foto por OCR) e separa os campos da vaga.
 * Só preenche o que encontra com segurança: o usuário revisa tudo antes de publicar.
 */
export function extrairVaga(texto: string): VagaExtraida {
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const todo = semAcento(texto);
  const out: VagaExtraida = {};

  // Título: primeira linha curta que não é rótulo de campo nem valor
  const titulo = linhas.find((l) => l.length >= 3 && l.length <= 120 && !l.includes(":") && !/^r\$/i.test(l));
  if (titulo) out.title = titulo;

  // Cidade e categoria: nome encontrado no texto (sem acento)
  const cidade = CITY_OPTIONS.find((c) => contem(todo, semAcento(c.name)));
  if (cidade) out.cidade = cidade.slug;
  const categoria = CATEGORY_OPTIONS.find((c) => contem(todo, semAcento(c.name)));
  if (categoria) out.categoria = categoria.slug;

  // Contratação
  if (contem(todo, "clt")) out.contratacao = "CLT";
  else if (contem(todo, "pj")) out.contratacao = "PJ";
  else if (todo.includes("estagi")) out.contratacao = "ESTAGIO";
  else if (todo.includes("temporar")) out.contratacao = "TEMPORARIO";
  else if (todo.includes("aprendiz")) out.contratacao = "APRENDIZ";
  else if (todo.includes("autonom")) out.contratacao = "AUTONOMO";

  // Modalidade
  if (todo.includes("remoto") || todo.includes("home office")) out.modalidade = "REMOTO";
  else if (todo.includes("hibrid")) out.modalidade = "HIBRIDO";
  else if (todo.includes("presencial")) out.modalidade = "PRESENCIAL";

  // Salário: R$ 1.500,00 e R$ 2.000 viram mínimo e máximo
  const valores = [...texto.matchAll(/R\$\s*(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:,\d{1,2})?)/gi)].map((m) => valorBrasileiro(m[1])).filter(Boolean);
  if (valores.length >= 1) {
    const [a, b] = valores.map(Number).sort((x, y) => x - y);
    out.salario_min = String(a);
    if (valores.length >= 2 && b !== a) out.salario_max = String(b);
  }

  // Quantidade de vagas: "3 vagas" ou "Vagas: 3"
  const qtd = texto.match(/(\d{1,3})\s+vagas?\b/i) ?? texto.match(/vagas?\s*:\s*(\d{1,3})/i);
  if (qtd) out.vagas = qtd[1];

  // Seções: títulos como "Requisitos", "Benefícios", "Responsabilidades"
  const secoes: Record<string, string[]> = {};
  let secaoAtual: string | null = null;
  const restante: string[] = [];
  for (const linha of linhas) {
    const norm = semAcento(linha).replace(/[:.]$/, "").trim();
    const achada = TITULOS_SECAO.find((s) => s.padrao.test(norm));
    if (achada) {
      secaoAtual = achada.chave;
      secoes[achada.chave] = secoes[achada.chave] ?? [];
      continue;
    }
    if (secaoAtual) secoes[secaoAtual].push(linha);
    else restante.push(linha);
  }
  for (const s of TITULOS_SECAO) {
    const itens = secoes[s.chave];
    if (itens?.length) out[s.chave] = itens.join("\n");
  }

  // Descrição: o que não virou seção; se nada sobrar, o texto inteiro
  const descricao = restante.slice(1).join("\n").trim() || linhas.join("\n");
  if (descricao.length >= 20) out.descricao = descricao.slice(0, 8000);

  return out;
}
