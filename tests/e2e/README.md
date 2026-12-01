# Testes automáticos (ponta a ponta)

Rodam no navegador (Chromium) contra o site local e o Supabase configurado em `.env.local`.

## 1. Sem login (sempre roda)

```bash
npm run test:e2e
```

Cobre: home, busca, vaga com dados estruturados, 404, proteção das áreas privadas, login, cadastro, robots/sitemap e cabeçalhos de segurança.

## 2. Com login (admin e candidato)

Crie **duas contas de teste** no site (uma administradora e uma candidata), confirme o e-mail e promova a administradora pelo SQL, como no README.

No Terminal, informe as credenciais **sem** gravá-las em lugar nenhum. O `read -s` não mostra a senha na tela nem no histórico:

```bash
read -s "TEST_ADMIN_PASSWORD?Senha do admin de teste: "; echo
read -s "TEST_CANDIDATE_PASSWORD?Senha do candidato de teste: "; echo
export TEST_ADMIN_EMAIL="seu-email-admin@exemplo.com"
export TEST_CANDIDATE_EMAIL="seu-email-candidato@exemplo.com"
export TEST_ADMIN_PASSWORD TEST_CANDIDATE_PASSWORD
npm run test:e2e
```

Esses testes:
- **Admin:** muda o título da home, confere no site e **restaura o título original** (mesmo se falhar).
- **Candidato:** candidata-se à vaga de teste com autorização de contato e confere a mensagem; tenta de novo e confere o bloqueio de duplicidade; confere que não acessa o painel admin.

A vaga de teste precisa estar publicada (`dev-auxiliar-administrativo-teste`). Se não estiver, o teste é pulado com aviso.

## Limpeza depois dos testes com login

Cada execução com login cria uma candidatura de teste. Para removê-la, no SQL Editor (troque o e-mail):

```sql
delete from public.applications
where candidate_id = (select id from auth.users where email = 'seu-email-candidato@exemplo.com')
  and job_id = (select id from public.jobs where slug = 'dev-auxiliar-administrativo-teste');
```

## Relatório

Erros geram captura de tela em `test-results/`. Essa pasta não vai para o GitHub.
