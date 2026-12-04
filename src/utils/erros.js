// Traduz os códigos de erro do Firebase Authentication para mensagens em português
export function traduzirErro(error) {
  const codigo = error?.code || '';
  const mensagem = error?.message || '';

  if (mensagem.includes('INVALID_LOGIN_CREDENTIALS')) return 'E-mail ou senha incorretos.';

  switch (codigo) {
    case 'auth/invalid-email':
      return 'E-mail inválido.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos.';
    case 'auth/email-already-in-use':
      return 'Já existe uma conta com esse e-mail.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet.';
    case 'auth/operation-not-allowed':
      return 'O login por e-mail e senha não está ativado no Firebase.';
    default:
      return mensagem || 'Ocorreu um erro inesperado.';
  }
}
