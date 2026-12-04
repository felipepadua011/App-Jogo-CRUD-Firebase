import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { db } from '../firebaseConfig';
import { avisar } from '../utils/avisar';

// Quantos jogadores aparecem acima e abaixo do jogador logado
const VIZINHOS = 4;
const TAMANHO_LISTA = VIZINHOS * 2 + 1; // 9 jogadores

// Escolhe a faixa do ranking que aparece na tela:
// os 4 jogadores com pontuação logo acima, o jogador logado e os 4 logo abaixo.
// Perto do topo ou do fim do ranking, completa com quem estiver disponível para mostrar 9.
export function faixaDoRanking(totalJogadores, minhaPosicao) {
  if (minhaPosicao < 0) return [0, Math.min(TAMANHO_LISTA, totalJogadores)];
  let inicio = Math.max(0, minhaPosicao - VIZINHOS);
  let fim = Math.min(totalJogadores, inicio + TAMANHO_LISTA);
  inicio = Math.max(0, fim - TAMANHO_LISTA);
  return [inicio, fim];
}

// Tela de RANKING: jogadores ordenados pela pontuação (número de vitórias em todos os jogos)
export default function Rank({ usuario }) {
  const [jogadores, setJogadores] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarRanking = async () => {
    setCarregando(true);
    try {
      const resultado = await db.collection('jogadores').orderBy('vitorias', 'desc').get();
      setJogadores(resultado.docs.map((doc, i) => ({ id: doc.id, posicao: i + 1, ...doc.data() })));
    } catch (error) {
      avisar('Erro', 'Não foi possível carregar o ranking: ' + error.message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarRanking();
  }, []);

  const minhaPosicao = jogadores.findIndex((j) => j.id === usuario.uid);
  const [inicio, fim] = faixaDoRanking(jogadores.length, minhaPosicao);
  const lista = jogadores.slice(inicio, fim);

  const renderJogador = (jogador) => {
    const souEu = jogador.id === usuario.uid;
    return (
      <View key={jogador.id} style={[styles.linha, souEu && styles.linhaEu]}>
        <Text style={styles.posicao}>{jogador.posicao}º</Text>
        <Text style={[styles.nome, souEu && styles.negrito]} numberOfLines={1}>
          {jogador.nome}{souEu ? ' (você)' : ''}
        </Text>
        <Text style={styles.vitorias}>{jogador.vitorias || 0} pts</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Text style={styles.title}>Ranking</Text>
        <TouchableOpacity onPress={carregarRanking}>
          <Text style={styles.atualizar}>Atualizar</Text>
        </TouchableOpacity>
      </View>

      {minhaPosicao >= 0 && (
        <Text style={styles.minhaPosicao}>Sua posição: {minhaPosicao + 1}º de {jogadores.length}</Text>
      )}
      <Text style={styles.explicacao}>Cada vitória vale 1 ponto (quiz, jogo da velha, batalha naval e partidas online).</Text>

      {carregando ? (
        <ActivityIndicator size="large" style={styles.carregando} />
      ) : jogadores.length === 0 ? (
        <Text style={styles.vazio}>Nenhum jogador no ranking ainda.</Text>
      ) : (
        <ScrollView>
          <View style={styles.cabecalhoLista}>
            <Text style={[styles.posicao, styles.cabecalhoTexto]}>Pos.</Text>
            <Text style={[styles.nome, styles.cabecalhoTexto]}>Jogador</Text>
            <Text style={styles.cabecalhoTexto}>Pontuação</Text>
          </View>
          {inicio > 0 && <Text style={styles.separador}>• • •</Text>}
          {lista.map(renderJogador)}
          {fim < jogadores.length && <Text style={styles.separador}>• • •</Text>}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, padding: 20, backgroundColor: '#f5f5f5',
  },
  cabecalho: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10,
  },
  title: {
    fontSize: 24, fontWeight: 'bold',
  },
  atualizar: {
    color: '#6200ee', fontSize: 16,
  },
  minhaPosicao: {
    fontSize: 16, marginBottom: 4, color: '#333',
  },
  explicacao: {
    fontSize: 13, color: '#777', marginBottom: 12,
  },
  cabecalhoLista: {
    flexDirection: 'row', paddingHorizontal: 14, marginBottom: 6,
  },
  cabecalhoTexto: {
    fontSize: 13, color: '#777', fontWeight: 'bold',
  },
  carregando: {
    marginTop: 40,
  },
  vazio: {
    textAlign: 'center', marginTop: 40, color: '#666',
  },
  linha: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    padding: 14, borderRadius: 8, marginBottom: 8,
  },
  linhaEu: {
    backgroundColor: '#ede7f6', borderWidth: 1, borderColor: '#6200ee',
  },
  posicao: {
    width: 45, fontSize: 16, fontWeight: 'bold',
  },
  nome: {
    flex: 1, fontSize: 16,
  },
  negrito: {
    fontWeight: 'bold',
  },
  vitorias: {
    fontSize: 14, color: '#666',
  },
  separador: {
    textAlign: 'center', color: '#999', marginVertical: 6,
  },
});
