import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator
} from 'react-native';
import firebase, { auth, db } from '../firebaseConfig';
import { avisar } from '../utils/avisar';
import { traduzirErro } from '../utils/erros';

// Tela de CADASTRO: cria a conta no Firebase Authentication
// e o registro do jogador na coleção 'jogadores' do Firestore (usada no ranking)
export default function Cadastro({ onVoltar }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const cadastrar = async () => {
    if (!nome.trim() || !email.trim() || !senha) {
      avisar('Aviso', 'Preencha nome, e-mail e senha.');
      return;
    }
    if (senha.length < 6) {
      avisar('Aviso', 'A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (senha !== confirmarSenha) {
      avisar('Aviso', 'As senhas não conferem.');
      return;
    }

    setCarregando(true);
    try {
      // 1. Cria a conta (e já deixa o usuário logado)
      const credencial = await auth.createUserWithEmailAndPassword(email.trim(), senha);
      await credencial.user.updateProfile({ displayName: nome.trim() });

      // 2. Cria o jogador no banco, com o placar zerado
      // O id do documento é o mesmo id do usuário no Authentication (uid)
      await db.collection('jogadores').doc(credencial.user.uid).set({
        nome: nome.trim(),
        email: email.trim(),
        vitorias: 0,
        derrotas: 0,
        empates: 0,
        criadoEm: firebase.firestore.FieldValue.serverTimestamp(),
      });
      // O App.js percebe o login e abre as telas do jogo
    } catch (error) {
      avisar('Erro no cadastro', traduzirErro(error));
      setCarregando(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Cadastrar</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Senha (mínimo 6 caracteres)"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmar senha"
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
        secureTextEntry
      />

      <TouchableOpacity style={styles.botao} onPress={cadastrar} disabled={carregando}>
        {carregando
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.botaoTexto}>Cadastrar</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={onVoltar} style={styles.voltar}>
        <Text style={styles.voltarTexto}>Já tenho conta — voltar para o login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#fff',
  },
  content: {
    flexGrow: 1, justifyContent: 'center', padding: 24,
  },
  title: {
    fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30,
  },
  input: {
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 14, fontSize: 16, marginBottom: 14,
  },
  botao: {
    backgroundColor: '#6200ee', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 6,
  },
  botaoTexto: {
    color: '#fff', fontSize: 16, fontWeight: 'bold',
  },
  voltar: {
    marginTop: 20, alignItems: 'center',
  },
  voltarTexto: {
    color: '#6200ee',
  },
});
