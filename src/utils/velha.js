// Regras do jogo da velha, usadas no modo contra o computador e no modo online

// As 8 combinações que ganham o jogo (posições do tabuleiro de 0 a 8)
export const LINHAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // linhas
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // colunas
  [0, 4, 8], [2, 4, 6],            // diagonais
];

// Retorna 'X' ou 'O' se alguém ganhou, 'empate' se o tabuleiro encheu, ou null se o jogo continua
export function verificarResultado(tabuleiro) {
  for (const [a, b, c] of LINHAS) {
    if (tabuleiro[a] && tabuleiro[a] === tabuleiro[b] && tabuleiro[a] === tabuleiro[c]) {
      return tabuleiro[a];
    }
  }
  return tabuleiro.every(Boolean) ? 'empate' : null;
}

// Jogada do computador (O):
// 1. ganha se puder  2. bloqueia o jogador  3. pega o centro  4. pega um canto  5. qualquer casa livre
export function jogadaDoComputador(tabuleiro) {
  const completarLinha = (simbolo) => {
    for (const linha of LINHAS) {
      const valores = linha.map((i) => tabuleiro[i]);
      if (valores.filter((v) => v === simbolo).length === 2 && valores.includes(null)) {
        return linha[valores.indexOf(null)];
      }
    }
    return -1;
  };

  let casa = completarLinha('O');
  if (casa >= 0) return casa;
  casa = completarLinha('X');
  if (casa >= 0) return casa;
  if (!tabuleiro[4]) return 4;

  const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const cantosLivres = [0, 2, 6, 8].filter((i) => !tabuleiro[i]);
  if (cantosLivres.length) return sortear(cantosLivres);
  return sortear(tabuleiro.map((v, i) => (v ? null : i)).filter((i) => i !== null));
}
