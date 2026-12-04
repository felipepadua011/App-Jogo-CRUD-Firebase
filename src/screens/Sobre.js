import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { auth } from '../firebaseConfig';

// Tela SOBRE: informações do app e do autor, e botão para sair da conta
export default function Sobre({ usuario }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sobre</Text>

      <View style={styles.cartao}>
        <Text style={styles.rotulo}>Aplicativo</Text>
        <Text style={styles.valor}>ArenaPlay</Text>

        <Text style={styles.rotulo}>Disciplina</Text>
        <Text style={styles.valor}>Engenharia de Aplicações Móveis — PUC Minas Poços de Caldas</Text>

        <Text style={styles.rotulo}>Desenvolvido por</Text>
        <Text style={styles.valor}>Felipe Pereira de Padua</Text>

        <Text style={styles.rotulo}>Professor</Text>
        <Text style={styles.valor}>Prof. M. Sc. Will Machado</Text>
      </View>

      <View style={styles.cartao}>
        <Text style={styles.rotulo}>Conectado como</Text>
        <Text style={styles.valor}>{usuario.displayName || '-'}</Text>
        <Text style={styles.email}>{usuario.email}</Text>
      </View>

      <TouchableOpacity style={styles.botao} onPress={() => auth.signOut()}>
        <Text style={styles.botaoTexto}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, padding: 20, backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24, fontWeight: 'bold', marginBottom: 20,
  },
  cartao: {
    backgroundColor: '#fff', padding: 18, borderRadius: 10, marginBottom: 15,
  },
  rotulo: {
    fontSize: 13, color: '#888', marginTop: 6,
  },
  valor: {
    fontSize: 16, marginBottom: 4,
  },
  email: {
    fontSize: 14, color: '#666',
  },
  botao: {
    borderWidth: 1, borderColor: '#e53935', padding: 14, borderRadius: 8, alignItems: 'center',
  },
  botaoTexto: {
    color: '#e53935', fontSize: 16, fontWeight: 'bold',
  },
});
