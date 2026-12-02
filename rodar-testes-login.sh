#!/bin/bash
# Roda os testes com login. Pergunta as senhas na tela (digitadas escondidas).
# As senhas NÃO são gravadas em arquivo.

cd "$(dirname "$0")" || exit 1

ADMIN_EMAIL="semesp.pf@gmail.com"
CANDIDATO_EMAIL="teste1@gmail.com"

echo ""
echo "Conta admin:     $ADMIN_EMAIL"
echo "Conta candidato: $CANDIDATO_EMAIL"
echo ""

read -s -p "Digite a senha do ADMIN e aperte Enter: " TEST_ADMIN_PASSWORD
echo ""
read -s -p "Digite a senha do CANDIDATO e aperte Enter: " TEST_CANDIDATE_PASSWORD
echo ""
echo ""

export TEST_ADMIN_EMAIL="$ADMIN_EMAIL"
export TEST_CANDIDATE_EMAIL="$CANDIDATO_EMAIL"
export TEST_ADMIN_PASSWORD
export TEST_CANDIDATE_PASSWORD

npm run test:e2e
