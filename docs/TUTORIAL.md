# Tutorial: Vagas Porto Franco Online

Este guia ensina a rodar, publicar e administrar o site, e a resolver os erros mais comuns.

## 1. Onde está cada coisa

| O quê | Onde |
|---|---|
| Código do site | Repositório `portofranconline2/vagas-porto-franco-online` no GitHub (branch `main`) |
| Pasta no seu Mac | `/Users/portofranco.online/CLAUDE/PROJETOS/vagas-porto-franco-online` |
| Site publicado | https://portofranconline2.github.io/vagas-porto-franco-online/ |
| Painel admin | https://portofranconline2.github.io/vagas-porto-franco-online/admin/ (entre com a conta admin) |
| Banco e login | Painel do Supabase, projeto `cepstobeutttjclcucah` |
| Migrações (SQL) | Pasta `supabase/migrations/`, executadas em ordem numérica |

## 2. Rodar o site no seu computador

```bash
cd /Users/portofranco.online/CLAUDE/PROJETOS/vagas-porto-franco-online
npm install
npm run dev
```

Abra http://localhost:3000 no navegador. Para parar, use `Ctrl+C` no Terminal.

Para conferir antes de publicar:

```bash
npm run lint
npx tsc --noEmit
npx vitest run
npm run build
```

Todos precisam terminar sem erro.

## 3. Publicar uma alteração

O site é publicado automaticamente quando o código chega à branch `main` do GitHub.

1. Confira o que mudou: `git status`
2. Grave a alteração: `git add -A && git commit -m "descrição curta"`
3. Envie: `git push origin main`
4. Espere 2 a 5 minutos e atualize a página do site.

Se o `git push` pedir usuário e senha, use `portofranconline2` e um **token de acesso pessoal** do GitHub (não a senha da conta). O token é criado em github.com → Settings → Developer settings → Personal access tokens.

## 4. Painel admin: o que você pode mudar

Entre no painel e use o menu lateral.

| Página | O que faz |
|---|---|
| **Início** | Contadores gerais (vagas, empresas, candidatos, visitas) |
| **Conteúdo e marca** | Textos da página inicial, cores, logo, foto de perfil da marca, vídeo, destaque e a ordem das seções |
| **Vagas** | Aprovar, pausar ou destacar vagas |
| **Empresas** | Aprovar ou bloquear empresas cadastradas |
| **Candidatos** | Buscar candidatos e abrir currículos (todo acesso fica registrado) |
| **Meu perfil** | Trocar nome e senha do admin |

### Como trocar o vídeo de apresentação
1. Painel → **Conteúdo e marca** → seção **Vídeo de apresentação**.
2. Escolha o arquivo MP4 (até 50 MB) em **Trocar o vídeo**.
3. Clique em **Salvar**. O site passa a mostrar o novo vídeo.

### Como trocar a foto de perfil da marca
1. Painel → **Conteúdo e marca** → **Imagem de perfil da marca**.
2. Envie PNG, JPG ou WEBP (até 5 MB) e salve. A foto aparece redonda no bloco da marca.

### Como mudar cores e textos
Em **Conteúdo e marca** há campos para as cores do tema, o título e o texto da página inicial, e o destaque. Clique em **Salvar** e atualize o site.

### Como mostrar, esconder ou reordenar seções da página inicial
Em **Conteúdo e marca**, marque ou desmarque cada seção e use as setas para mudar a ordem.

## 5. Alterar o layout de verdade (código)

O painel cobre textos, cores, imagens, vídeo, destaque e ordem das seções. Mudanças de layout mais profundas (novas telas, outros blocos, outra disposição) são feitas no código:

1. Os estilos globais e as cores padrão ficam em `app/globals.css` e `lib/site-content.ts`.
2. Cada seção da página inicial está em `app/page.tsx`.
3. Os componentes reutilizáveis ficam em `components/`.

Depois de alterar, rode os testes da seção 2 e publique (seção 3).

## 6. Configurações que só se fazem no Supabase

Estes passos são feitos uma vez, no painel do Supabase.

- **Migração 009 (vídeo e foto de perfil):** SQL Editor → cole o conteúdo de `supabase/migrations/009_site_video_avatar.sql` → **Run**.
- **Tema escuro:** se o site estiver com cores antigas, o tema salvo está sobrepondo o padrão. Em Conteúdo e marca troque as cores, ou rode no SQL Editor: `delete from settings where key = 'site.theme';`
- **Login com Google:** Authentication → Providers → Google, com o ID e o segredo do cliente OAuth criados no Google Cloud. Em Authentication → URL Configuration, adicione `https://portofranconline2.github.io/vagas-porto-franco-online/entrar/` aos redirecionamentos permitidos.
- **Confirmação de e-mail:** Authentication → URL Configuration → Site URL deve ser `https://portofranconline2.github.io/vagas-porto-franco-online/`.

## 7. Erros comuns e como resolver

| Sintoma | Causa provável | Solução |
|---|---|---|
| `npm run dev` não abre o site | Porta 3000 ocupada por outro servidor | Feche o outro servidor (`Ctrl+C` no Terminal antigo) e rode de novo |
| `npm run build` com erro de tipo ou lint | Alteração incompleta | Rode `npx tsc --noEmit` e `npm run lint`; corrija o arquivo indicado |
| `git push` pede senha e não aceita | GitHub não aceita senha para git | Use um token de acesso pessoal no lugar da senha |
| Site não muda depois de publicar | Publicação ainda em andamento | Espere 5 minutos e atualize com `Cmd+Shift+R` |
| Site aparece com cores antigas | Tema salvo no banco sobrepõe o padrão | Veja "Tema escuro" na seção 6 |
| Vídeo não envia no painel | Arquivo acima de 50 MB, ou não é MP4, ou migração 009 não foi rodada | Comprima o vídeo e confirme a migração 009 |
| Foto ou logo não envia | Arquivo acima de 5 MB ou formato não permitido | Use PNG, JPG ou WEBP até 5 MB |
| "E-mail ou senha incorretos" ao entrar | Senha errada, ou e-mail ainda não confirmado | Se o e-mail não foi confirmado, o site mostra a mensagem certa e oferece reenviar |
| Link de confirmação diz que expirou | O link já foi usado ou passou do prazo | Na tela de entrar, clique em **Reenviar e-mail de confirmação** |
| "Email rate limit exceeded" | Muitos e-mails pedidos em pouco tempo | Aguarde cerca de 1 hora e tente uma vez |
| Login com Google não funciona | Google não configurado no Supabase | Veja "Login com Google" na seção 6 |
| Painel admin pede login e não entra | Conta sem permissão de admin | Confirme a conta no Supabase (tabela de perfis, papel `admin`) |
| Currículo não abre | Link de acesso expirou (5 minutos) | Abra o currículo de novo pelo painel |

Se o erro não estiver aqui, copie a mensagem exata que aparece e guarde junto com o que você fez logo antes.

## 8. Checklist final antes de divulgar

- [ ] `npm run lint`, `npx tsc --noEmit`, `npx vitest run` e `npm run build` passam
- [ ] Migrações 000 a 009 rodadas no Supabase
- [ ] Tema escuro aplicado (ou cores definidas no painel)
- [ ] Vídeo e foto de perfil enviados pelo painel
- [ ] Login com e-mail, cadastro de candidato e cadastro de empresa testados
- [ ] Login com Google testado
- [ ] Política de Privacidade e Termos revisados
