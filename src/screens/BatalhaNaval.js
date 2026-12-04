import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { registrarResultado } from '../utils/resultado';

// Tabuleiro 6x6 e tamanho dos navios de cada lado
const TAM = 6;
const NAVIOS = [3, 2, 2];

// Cada casa guarda se tem navio e se já levou tiro
function criarTabuleiro() {
  return Array.from({ length: TAM * TAM }, () => ({ navio: false, tiro: false }));
}

// Coloca os navios em posições aleatórias, na horizontal ou vertical, sem sobrepor
function posicionarNavios() {
  const tabuleiro = criarTabuleiro();
  for (const tamanho of NAVIOS) {
    let colocado = false;
    while (!colocado) {
      const horizontal = Math.random() < 0.5;
      const linha = Math.floor(Math.random() * (horizontal ? TAM : TAM - tamanho + 1));
      const coluna = Math.floor(Math.random() * (horizontal ? TAM - tamanho + 1 : TAM));
      const casas = Array.from({ length: tamanho }, (_, k) =>
        horizontal ? linha * TAM + coluna + k : (linha + k) * TAM + coluna
      );
      if (casas.every((i) => !tabuleiro[i].navio)) {
        casas.forEach((i) => { tabuleiro[i].navio = true; });
        colocado = true;
      }
    }
  }
  return tabuleiro;
}

// Quantas partes de navio ainda não foram atingidas
const partesRestantes = (tabuleiro) => tabuleiro.filter((c) => c.navio && !c.tiro).length;

// Casas vizinhas (cima, baixo, esquerda, direita)
function vizinhos(i) {
  const linha = Math.floor(i / TAM);
  const coluna = i % TAM;
  const lista = [];
  if (linha > 0) lista.push(i - TAM);
  if (linha < TAM - 1) lista.push(i + TAM);
  if (coluna > 0) lista.push(i - 1);
  if (coluna < TAM - 1) lista.push(i + 1);
  return lista;
}

// Escolhe onde o computador atira:
// se ele acertou algo antes, tenta as casas vizinhas; senão, atira numa casa aleatória
function tiroDoComputador(tabuleiro, alvos) {
  const pendentes = alvos.filter((i) => !tabuleiro[i].tiro);
  if (pendentes.length) return pendentes[0];
  const livres = tabuleiro.map((c, i) => (c.tiro ? null : i)).filter((i) => i !== null);
  return livres[Math.floor(Math.random() * livres.length)];
}

const MENSAGEM_INICIAL = 'Toque no tabuleiro do inimigo para atirar.';

export default function BatalhaNaval({ usuario, onVoltar }) {
  const [inimigo, setInimigo] = useState(posicionarNavios);
  const [meu, setMeu] = useState(posicionarNavios);
  const [resultado, setResultado] = useState(null); // 'vitoria' ou 'derrota'
  const [mensagem, setMensagem] = useState(MENSAGEM_INICIAL);
  const alvosComputador = useRef([]);

  const finalizar = (fim) => {
    setResultado(fim);
    registrarResultado(usuario, fim).catch((error) => console.error(error));
  };

  const atirar = (i) => {
    if (resultado || inimigo[i].tiro) return;

    // Seu tiro
    const novoInimigo = inimigo.map((c, k) => (k === i ? { ...c, tiro: true } : c));
    const voceAcertou = novoInimigo[i].navio;
    setInimigo(novoInimigo);

    if (partesRestantes(novoInimigo) === 0) {
      setMensagem('Você afundou todos os navios!');
      finalizar('vitoria');
      return;
    }

    // Tiro do computador
    const novoMeu = meu.map((c) => ({ ...c }));
    const alvo = tiroDoComputador(novoMeu, alvosComputador.current);
    novoMeu[alvo].tiro = true;
    const computadorAcertou = novoMeu[alvo].navio;
    if (computadorAcertou) {
      alvosComputador.current = [...alvosComputador.current, ...vizinhos(alvo)];
    }
    setMeu(novoMeu);

    setMensagem(
      `Você: ${voceAcertou ? 'acertou! 💥' : 'água.'}   Computador: ${computadorAcertou ? 'acertou seu navio!' : 'água.'}`
    );

    if (partesRestantes(novoMeu) === 0) finalizar('derrota');
  };

  // Começa uma partida nova (no meio do jogo, a partida atual é descartada)
  const reiniciar = () => {
    setInimigo(posicionarNavios());
    setMeu(posicionarNavios());
    alvosComputador.current = [];
    setResultado(null);
    setMensagem(MENSAGEM_INICIAL);
  };

  const renderTabuleiro = (tabuleiro, { tamanho, mostrarNavios, onPress }) => (
    <View style={{ width: TAM * tamanho, flexDirection: 'row', flexWrap: 'wrap' }}>
      {tabuleiro.map((casa, i) => {
        const acerto = casa.tiro && casa.navio;
        const agua = casa.tiro && !casa.navio;
        return (
          <TouchableOpacity
            key={i}
            disabled={!onPress}
            onPress={() => onPress && onPress(i)}
            style={[
              styles.casa,
              { width: tamanho, height: tamanho },
              mostrarNavios && casa.navio && styles.casaNavio,
              agua && styles.casaAgua,
              acerto && styles.casaAcerto,
            ]}
          >
            <Text style={{ fontSize: tamanho * 0.45 }}>{acerto ? '💥' : agua ? '•' : ''}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltarArea}>
        <Text style={styles.voltar}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Batalha naval</Text>

      {resultado ? (
        <View style={[styles.fim, resultado === 'vitoria' && styles.fimVitoria]}>
          <Text style={styles.fimTexto}>
            {resultado === 'vitoria' ? 'Você venceu! 🎉' : 'O computador afundou sua frota.'}
          </Text>
          <TouchableOpacity style={styles.botao} onPress={reiniciar}>
            <Text style={styles.botaoTexto}>Jogar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.mensagem}>{mensagem}</Text>
      )}

      <Text style={styles.legenda}>
        Tabuleiro do inimigo — faltam {partesRestantes(inimigo)} partes de navio
      </Text>
      {renderTabuleiro(inimigo, {
        tamanho: 48,
        mostrarNavios: resultado === 'derrota', // no fim, mostra onde estavam os navios
        onPress: atirar,
      })}

      <Text style={styles.legenda}>
        Seu tabuleiro — faltam {partesRestantes(meu)} partes de navio
      </Text>
      {renderTabuleiro(meu, { tamanho: 30, mostrarNavios: true })}

      <TouchableOpacity style={styles.botaoReiniciar} onPress={reiniciar}>
        <Text style={styles.botaoReiniciarTexto}>↺ Reiniciar partida</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, padding: 20, alignItems: 'center', backgroundColor: '#f5f5f5',
  },
  voltarArea: {
    alignSelf: 'flex-start',
  },
  voltar: {
    color: '#6200ee', fontSize: 16,
  },
  title: {
    fontSize: 24, fontWeight: 'bold', marginTop: 10,
  },
  mensagem: {
    fontSize: 15, marginVertical: 12, textAlign: 'center',
  },
  fim: {
    alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 14,
    marginVertical: 12, borderWidth: 2, borderColor: '#999', width: 288,
  },
  fimVitoria: {
    borderColor: '#2e7d32',
  },
  fimTexto: {
    fontSize: 18, fontWeight: 'bold', marginBottom: 10, textAlign: 'center',
  },
  legenda: {
    fontSize: 14, color: '#555', marginTop: 14, marginBottom: 6,
  },
  casa: {
    borderWidth: 1, borderColor: '#90a4ae', backgroundColor: '#e3f2fd',
    alignItems: 'center', justifyContent: 'center',
  },
  casaNavio: {
    backgroundColor: '#90a4ae',
  },
  casaAgua: {
    backgroundColor: '#bbdefb',
  },
  casaAcerto: {
    backgroundColor: '#ffcdd2',
  },
  botao: {
    backgroundColor: '#6200ee', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 8,
  },
  botaoTexto: {
    color: '#fff', fontSize: 16, fontWeight: 'bold',
  },
  botaoReiniciar: {
    marginTop: 18, borderWidth: 1, borderColor: '#6200ee', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 8,
  },
  botaoReiniciarTexto: {
    color: '#6200ee', fontSize: 16, fontWeight: 'bold',
  },
});
