import firebase, { db } from '../firebaseConfig';

const CAMPOS = { vitoria: 'vitorias', derrota: 'derrotas', empate: 'empates' };

// Soma o resultado de uma partida no jogador (coleção 'jogadores' do Firestore)
// jogador: o usuário logado ({ uid, displayName, email }) ou um jogador de uma partida online ({ uid, nome })
// resultado: 'vitoria', 'derrota' ou 'empate'
// acertos: usado pelo quiz (soma no total de acertos do jogador)
export async function registrarResultado(jogador, resultado, acertos = 0) {
  const incremento = firebase.firestore.FieldValue.increment;
  const dados = {
    nome: jogador.nome || jogador.displayName || jogador.email,
    [CAMPOS[resultado]]: incremento(1),
  };
  if (jogador.email) dados.email = jogador.email;
  if (acertos > 0) dados.acertos = incremento(acertos);

  // merge: atualiza só esses campos, sem apagar o resto do documento
  await db.collection('jogadores').doc(jogador.uid).set(dados, { merge: true });
}
