import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { auth, firebaseConfigurado } from './firebaseConfig';

// Telas
import Login from './screens/Login';
import Cadastro from './screens/Cadastro';
import Rank from './screens/Rank';
import Jogar from './screens/Jogar';
import Sobre from './screens/Sobre';

// Rodapé com Rank | Jogar | Sobre
import Rodape from './components/Rodape';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [telaInicial, setTelaInicial] = useState('login'); // 'login' ou 'cadastro'
  const [aba, setAba] = useState('jogar');                  // 'rank', 'jogar' ou 'sobre'

  useEffect(() => {
    if (!firebaseConfigurado) {
      setCarregando(false);
      return;
    }

    // O Firebase avisa aqui sempre que o usuário entra ou sai da conta
    const pararDeOuvir = auth.onAuthStateChanged((usuarioAtual) => {
      setUsuario(usuarioAtual);
      if (!usuarioAtual) setTelaInicial('login');
      setCarregando(false);
    });
    return pararDeOuvir;
  }, []);

  if (!firebaseConfigurado) {
    return (
      <View style={styles.centro}>
        <Text style={styles.aviso}>Firebase não configurado</Text>
        <Text style={styles.avisoTexto}>
          Preencha as credenciais do seu projeto no arquivo firebaseConfig.js
        </Text>
      </View>
    );
  }

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Sem usuário logado: telas de autenticação e cadastro
  if (!usuario) {
    return telaInicial === 'login'
      ? <Login onCadastrar={() => setTelaInicial('cadastro')} />
      : <Cadastro onVoltar={() => setTelaInicial('login')} />;
  }

  // Usuário logado: telas do jogo com o rodapé
  return (
    <View style={styles.container}>
      <View style={styles.conteudo}>
        {aba === 'rank' && <Rank usuario={usuario} />}
        {aba === 'jogar' && <Jogar usuario={usuario} />}
        {aba === 'sobre' && <Sobre usuario={usuario} />}
      </View>

      <Rodape abaAtual={aba} onTrocarAba={setAba} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
    backgroundColor: '#f5f5f5',
  },
  conteudo: {
    flex: 1,
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  aviso: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  avisoTexto: {
    fontSize: 16,
    textAlign: 'center',
    color: '#555',
  },
});
