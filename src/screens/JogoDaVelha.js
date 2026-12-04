import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { registrarResultado } from '../utils/resultado';
import { verificarResultado, jogadaDoComputador } from '../utils/velha';

const MENSAGENS = {
  X: 'Você venceu! 🎉',
  O: 'O computador venceu.',
  empate: 'Deu velha! Empate.',
};

const RESULTADO_RANKING = { X: 'vitoria', O: 'derrota', empate: 'empate' };

export default function JogoDaVelha({ usuario, onVoltar }) {
  const [tabuleiro, setTabuleiro] = useState(Array(9).fill(null));
  const [resultado, setResultado] = useState(null);
  const [placar, setPlacar] = useState({ X: 0, O: 0, empate: 0 });

  const finalizar = (fim) => {
    setResultado(fim);
    setPlacar((atual) => ({ ...atual, [fim]: atual[fim] + 1 }));
    registrarResultado(usuario, RESULTADO_RANKING[fim]).catch((error) => console.error(error));
  };

  const jogar = (casa) => {
    if (tabuleiro[casa] || resultado) return;

    // Jogada do jogador (X)
    const novo = [...tabuleiro];
    novo[casa] = 'X';
    let fim = verificarResultado(novo);

    // Se o jogo não acabou, o computador (O) responde na mesma hora
    if (!fim) {
      novo[jogadaDoComputador(novo)] = 'O';
      fim = verificarResultado(novo);
    }

    setTabuleiro(novo);
    if (fim) finalizar(fim);
  };

  // Limpa o tabuleiro (no meio da partida, ela é descartada e não conta no ranking)
  const reiniciar = () => {
    setTabuleiro(Array(9).fill(null));
    setResultado(null);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltarArea}>
        <Text style={styles.voltar}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Jogo da velha</Text>

      {resultado ? (
        <View style={[styles.fim, resultado === 'X' && styles.fimVitoria]}>
          <Text style={styles.fimTexto}>{MENSAGENS[resultado]}</Text>
          <TouchableOpacity style={styles.botao} onPress={reiniciar}>
            <Text style={styles.botaoTexto}>Jogar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.status}>Sua vez: você é o X</Text>
      )}

      <View style={styles.tabuleiro}>
        {tabuleiro.map((valor, i) => (
          <TouchableOpacity key={i} style={styles.casa} onPress={() => jogar(i)}>
            <Text style={[styles.simbolo, valor === 'O' && styles.simboloO]}>{valor}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.botaoReiniciar} onPress={reiniciar}>
        <Text style={styles.botaoReiniciarTexto}>↺ Reiniciar partida</Text>
      </TouchableOpacity>

      <Text style={styles.placar}>
        Nesta sessão — Vitórias: {placar.X}  Derrotas: {placar.O}  Empates: {placar.empate}
      </Text>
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
  status: {
    fontSize: 18, marginVertical: 15,
  },
  fim: {
    alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 14,
    marginVertical: 12, borderWidth: 2, borderColor: '#999', width: 270,
  },
  fimVitoria: {
    borderColor: '#2e7d32',
  },
  fimTexto: {
    fontSize: 20, fontWeight: 'bold', marginBottom: 10,
  },
  tabuleiro: {
    width: 270, height: 270, flexDirection: 'row', flexWrap: 'wrap',
  },
  casa: {
    width: 90, height: 90, borderWidth: 2, borderColor: '#333',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff',
  },
  simbolo: {
    fontSize: 44, fontWeight: 'bold', color: '#6200ee',
  },
  simboloO: {
    color: '#e53935',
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
  placar: {
    marginTop: 16, fontSize: 14, color: '#555', textAlign: 'center',
  },
});
