/** Traduz o erro de login do Supabase para o motivo exibido em /entrar. */
export function motivoDoErroDeLogin(message: string | null | undefined): "nao-confirmado" | "credenciais" {
  const texto = (message ?? "").toLowerCase();
  return texto.includes("not confirmed") || texto.includes("não confirmado") ? "nao-confirmado" : "credenciais";
}

/** Traduz o erro de reenvio/recuperação do Supabase para uma frase clara em português. */
export function mensagemDeReenvio(message: string | null | undefined): string {
  const texto = (message ?? "").toLowerCase();
  if (texto.includes("rate limit") || texto.includes("too many")) {
    return "Aguarde alguns minutos antes de pedir outro e-mail de confirmação.";
  }
  return "Não foi possível reenviar agora. Tente novamente em instantes.";
}
