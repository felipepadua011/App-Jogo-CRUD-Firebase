import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

// Rodapé com os botões das telas principais (como no rascunho do quadro)
const ABAS = [
  { id: 'rank', titulo: 'Rank' },
  { id: 'jogar', titulo: 'Jogar' },
  { id: 'sobre', titulo: 'Sobre' },
];

export default function Rodape({ abaAtual, onTrocarAba }) {
  return (
    <View style={styles.rodape}>
      {ABAS.map((aba) => {
        const ativa = abaAtual === aba.id;
        return (
          <TouchableOpacity
            key={aba.id}
            style={[styles.botao, ativa && styles.botaoAtivo]}
            onPress={() => onTrocarAba(aba.id)}
          >
            <Text style={[styles.texto, ativa && styles.textoAtivo]}>{aba.titulo}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rodape: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
  },
  botao: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  botaoAtivo: {
    borderTopWidth: 3,
    borderTopColor: '#6200ee',
  },
  texto: {
    fontSize: 16,
    color: '#666',
  },
  textoAtivo: {
    color: '#6200ee',
    fontWeight: 'bold',
  },
});
