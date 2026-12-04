import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import JogoDaVelha from './JogoDaVelha';
import Quiz from './Quiz';
import BatalhaNaval from './BatalhaNaval';
import VelhaOnline from './VelhaOnline';

// Jogos disponíveis: três contra o computador e um multiplayer (contra outros usuários)
const JOGOS = [
  { id: 'quiz', titulo: 'Quiz', descricao: 'Escolha um tema e responda 5 perguntas', componente: Quiz },
  { id: 'velha', titulo: 'Jogo da velha', descricao: 'Você (X) contra o computador (O)', componente: JogoDaVelha },
  { id: 'naval', titulo: 'Batalha naval', descricao: 'Afunde os navios do computador antes que ele afunde os seus', componente: BatalhaNaval },
  { id: 'online', titulo: 'Jogo da velha online 👥', descricao: 'Multiplayer: desafie outros usuários, cada um na sua vez', componente: VelhaOnline },
];

// Tela JOGAR: escolhe o jogo e abre ele
export default function Jogar({ usuario }) {
  const [jogo, setJogo] = useState(null);

  const escolhido = JOGOS.find((item) => item.id === jogo);
  if (escolhido) {
    const Jogo = escolhido.componente;
    return <Jogo usuario={usuario} onVoltar={() => setJogo(null)} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Jogar</Text>
      <Text style={styles.subtitulo}>Escolha um jogo — cada vitória conta no ranking:</Text>

      {JOGOS.map((item) => (
        <TouchableOpacity key={item.id} style={styles.cartao} onPress={() => setJogo(item.id)}>
          <Text style={styles.cartaoTitulo}>{item.titulo}</Text>
          <Text style={styles.cartaoDescricao}>{item.descricao}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, padding: 20, backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24, fontWeight: 'bold', marginBottom: 6,
  },
  subtitulo: {
    fontSize: 16, color: '#666', marginBottom: 20,
  },
  cartao: {
    backgroundColor: '#fff', padding: 18, borderRadius: 10, marginBottom: 12,
    borderLeftWidth: 5, borderLeftColor: '#6200ee',
  },
  cartaoTitulo: {
    fontSize: 18, fontWeight: 'bold', marginBottom: 4,
  },
  cartaoDescricao: {
    fontSize: 14, color: '#666',
  },
});
