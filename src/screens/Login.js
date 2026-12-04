import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { auth } from '../firebaseConfig';
import { avisar } from '../utils/avisar';
import { traduzirErro } from '../utils/erros';

// Tela de AUTENTICAÇÃO: e-mail, senha, "Esqueci minha senha", Logar e Cadastrar
export default function Login({ onCadastrar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const logar = async () => {
    if (!email.trim() || !senha) {
      avisar('Aviso', 'Preencha e-mail e senha.');
      return;
    }

    setCarregando(true);
    try {
      // Se der certo, o App.js percebe o login (onAuthStateChanged) e abre as telas do jogo
      await auth.signInWithEmailAndPassword(email.trim(), senha);
    } catch (error) {
      avisar('Erro ao entrar', traduzirErro(error));
      setCarregando(false);
    }
  };

  // Envia um e-mail do Firebase com o link para criar uma nova senha
  const esqueciSenha = async () => {
    if (!email.trim()) {
      avisar('Aviso', 'Digite seu e-mail no campo acima para recuperar a senha.');
      return;
    }

    try {
      await auth.sendPasswordResetEmail(email.trim());
      avisar('E-mail enviado', 'Confira sua caixa de entrada para criar uma nova senha.');
    } catch (error) {
      avisar('Erro', traduzirErro(error));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>Autenticação</Text>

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
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <TouchableOpacity onPress={esqueciSenha} style={styles.esqueci}>
        <Text style={styles.esqueciTexto}>Esqueci minha senha</Text>
      </TouchableOpacity>

      <View style={styles.botoes}>
        <TouchableOpacity style={[styles.botao, styles.botaoPrincipal]} onPress={logar} disabled={carregando}>
          {carregando
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.botaoTexto}>Logar</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.botao, styles.botaoSecundario]} onPress={onCadastrar}>
          <Text style={[styles.botaoTexto, styles.botaoTextoSecundario]}>Cadastrar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff',
  },
  title: {
    fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30,
  },
  input: {
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 14, fontSize: 16, marginBottom: 14,
  },
  esqueci: {
    alignSelf: 'flex-end', marginBottom: 20,
  },
  esqueciTexto: {
    color: '#6200ee',
  },
  botoes: {
    flexDirection: 'row', justifyContent: 'space-between',
  },
  botao: {
    flex: 1, padding: 15, borderRadius: 8, alignItems: 'center', marginHorizontal: 5,
  },
  botaoPrincipal: {
    backgroundColor: '#6200ee',
  },
  botaoSecundario: {
    borderWidth: 1, borderColor: '#6200ee',
  },
  botaoTexto: {
    color: '#fff', fontSize: 16, fontWeight: 'bold',
  },
  botaoTextoSecundario: {
    color: '#6200ee',
  },
});
