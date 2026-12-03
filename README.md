# Vagas Porto Franco Online

Portal de empregos de Porto Franco e região. Projeto separado dentro do repositório
`portofranconline/portofranco.online`, em `vagas-porto-franco-online/`. Não altera o site atual
(`index.html`, `painel/`, `publicidade/`, `sql/` etc.).

## Documentação

Tutorial completo (rodar, publicar, administrar e resolver erros): [docs/TUTORIAL.md](docs/TUTORIAL.md).

## Status desta etapa

| Área | Situação |
|---|---|
| Base Next.js 16 + React 19 + TypeScript + Tailwind 4 | Pronta |
| Home (busca, destaques, recentes, categorias, cidades, estatísticas reais, chamadas) | Pronta |
| Busca `/vagas` com filtros, ordenação e paginação (links reais) | Pronta |
| Detalhe `/vagas/[slug]` com botões de compartilhar | Pronta |
| SEO: metadados, Open Graph, sitemap, robots, JobPosting (schema.org) | Pronta |
| PWA: manifest, ícones, tema | Pronta |
| Banco: 4 migrations com RLS em 17 tabelas, papéis no servidor, Storage privado | Pronta (validada, ver abaixo) |
| Políticas de Privacidade e Termos de Uso | Versões iniciais, revisar antes do lançamento |
| Cadastro e login de candidato, perfil, currículo, candidaturas | Pronta |
| Cadastro de empresa, aprovação, painel da empresa | Pronta |
| Painel administrativo (conteúdo, vídeo, foto, vagas, empresas, candidatos) | Pronta |
| Notificações (e-mail, push, WhatsApp) | Pendente (estrutura de tabela pronta) |

## Tecnologias

Next.js 16 (App Router, Server Components), React 19, TypeScript, Tailwind CSS 4,
Supabase (PostgreSQL, Auth, Storage, RLS), framer-motion (animações, respeitam
"reduzir movimento"), Vitest.

## Estrutura

```
app/                 rotas (páginas, sitemap, robots, manifest)
components/          componentes reutilizáveis (JobCard, FilterPanel, Pagination…)
lib/                 regras puras: busca/filtros, formatação, SEO, env, listas de referência
services/            consultas ao Supabase (vagas, estatísticas)
types/               tipos do domínio
supabase/migrations/ schema, RLS e dados de referência, em ordem
public/brand/        logo oficial e ícones PWA (gerados a partir de Marca/)
```

## Instalação e desenvolvimento

Requisitos: Node 20+ e npm.

```bash
cd vagas-porto-franco-online
npm install
cp .env.example .env.local   # veja a seção de variáveis
npm run dev                  # http://localhost:3000
```

## Variáveis de ambiente

Crie `.env.local` (nunca versionar) com:

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Endereço do projeto Supabase existente (Project Settings > API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon/publishable). Segura no navegador, protegida pelo RLS |
| `NEXT_PUBLIC_SITE_URL` | Endereço público do site (Open Graph, sitemap, compartilhamento) |

Sem as duas variáveis do Supabase, o site sobe normalmente: a busca mostra "indisponível" e as
estatísticas mostram zero. **A service role key nunca vai para o frontend nem para o repositório.**

## Supabase

Não criamos outro projeto: use o projeto Supabase já existente do ecossistema Porto Franco.

As migrations são **estritamente aditivas**: não alteram, não apagam e não substituem nada que já exista no projeto. Ordem obrigatória:

0. `000_preflight.sql`: **rode primeiro, uma única vez**. Aborta com erro se já existir tabela, função ou bucket com nome igual aos do projeto. Se abortar, nada foi alterado: pare e me avise.

1. `001_initial_schema.sql`: tabelas do domínio, índices e triggers de `updated_at`.
   Não altera as tabelas existentes (`perfis`, `app_docs`, `app_docs_historico`).
2. `002_auth_policies.sql`: funções de papel (`is_admin`, `owns_company`), `ensure_my_profile` (cria o perfil de candidato após o login), 
   guardas de colunas sensíveis, RLS em todas as tabelas, buckets de Storage. Não há trigger em `auth.users`: ele é compartilhado com o sistema existente.
3. `003_seed_reference_data.sql`: cidades e categorias iniciais (dados reais da especificação).
4. `004_public_stats.sql`: função `public_stats()` com contagens agregadas (sem dado pessoal).

Políticas de RLS deste projeto usam o prefixo `vpf_`, então as políticas já existentes de outras tabelas nunca são removidas. Como aplicar: abra o **SQL Editor** do projeto Supabase, cole cada arquivo na ordem e clique em **Run**.

### Regras de segurança do banco

- Anônimo vê apenas vagas `APPROVED` dentro do prazo, de empresas `APROVADA`/`VERIFIED`.
- Candidato não altera o próprio papel (trigger `guard_profile_role`) e não vê perfis de outros.
- Empresa não altera status, verificação, destaque nem dono da empresa (trigger `guard_company_columns`).
- Empresa cria vagas apenas como `PENDING`; não marca destaque nem altera o status livremente (`guard_job_columns`).
- Candidatura só em vaga aprovada; uma candidatura por vaga (`applications_unique_per_job`).
- Currículos ficam no bucket `resumes` (privado, PDF, até 5 MB), em pasta com o `uid` do dono.
- Logos ficam no bucket `company-logos` (público, PNG/JPG/WEBP, até 2 MB).

### Como a validação foi feita

Não tenho acesso ao projeto Supabase a partir deste ambiente. Por isso validei as migrations em um
Postgres local (PGlite), com stubs mínimos de `auth` e `storage`:

- As 4 migrations executam sem erro, e a re-execução também (idempotência).
- 16 cenários de permissão e o isolamento de `auth.users` passaram: anônimo, candidato, empresa e admin tentando operações
  proibidas (auto-aprovação, virar admin, candidatura duplicada, destaque pela empresa etc.).

**Ainda falta** executar no projeto Supabase real e testar o fluxo de login com o Auth do Supabase.

## Scripts

```bash
npm run dev         # desenvolvimento
npm run build       # build de produção
npm run start       # servidor de produção (após build)
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # Vitest (busca, filtros, formatação, JSON-LD)
```

Estado validado nesta etapa: lint, typecheck, 18 testes unitários e build de produção passam.
Smoke test com `next start`: todas as rotas públicas respondem (200), vaga inexistente responde 404.

## Produção (Vercel)

1. Importe o repositório `portofranconline/portofranco.online` na Vercel.
2. Em **Root Directory**, selecione `vagas-porto-franco-online`.
3. Configure as variáveis de ambiente (seção acima) em Production e Preview.
4. Deploy. O build roda `next build`.

O repositório existente é publicado por outro caminho (Cloudflare Pages/GitHub Pages); esta
pasta não interfere nele porque tem `package.json` e build próprios.

## Manutenção

- Alterações de banco sempre por nova migration (`005_descricao.sql`), nunca manuais.
- Novas cidades e categorias: inserir na tabela pelo SQL Editor (depois o painel admin).
- Ao mudar a lista de cidades/categorias em `lib/reference.ts`, manter os mesmos slugs do banco.
- Arquivos com mais de 500 linhas devem ser divididos.

## Painel do administrador (`/admin`)

O admin altera pelo site: textos da tela inicial, foto de fundo, logo, cores do tema, bloco de divulgação da marca `@portofranco.online`, aprovação e destaque de vagas, e aprovação de empresas. Todas as ações são registradas em `admin_actions`.

### Como criar o primeiro administrador (uma vez)

1. No Supabase, em **Authentication → Users → Add user → Create new user**: informe o e-mail e uma senha, e marque **Auto Confirm User**.
2. Rode o site (`npm run dev`) e abra `http://localhost:3000/entrar`. Entre com esse e-mail e senha. Isso cria o perfil de candidato.
3. No **SQL Editor** do Supabase, troque o e-mail e rode:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'SEU-EMAIL-AQUI');
```

4. Entre de novo em `/entrar`. Você cai em `/admin`.

### Migration 005

Rode `005_site_content.sql` no SQL Editor (depois da 004). Ela cria o bucket `site-media` para as fotos e os valores padrão do conteúdo. Não altera nenhum objeto existente.

### Segurança

- O papel de admin é verificado no banco (RLS). Esconder o link não basta, e o servidor confere a cada ação.
- Textos, cores e links são validados no servidor. Links `javascript:` e `data:` são bloqueados.
- Fotos: PNG, JPG ou WEBP, até 5 MB, e só o admin envia.
