import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import firebase, { db } from '../firebaseConfig';
import { verificarResultado } from '../utils/velha';
import { registrarResultado } from '../utils/resultado';
import { avisar } from '../utils/avisar';

// MODO MULTIPLAYER: jogo da velha entre usuários, pelo Firestore
//
// Cada partida é um documento da coleção 'partidas':
//   jogadorX / jogadorO : { uid, nome }  (quem criou é o X; quem entra é o O)
//   participantes       : [uidX, uidO]   (para buscar as partidas de um usuário)
//   tabuleiro           : 9 casas com 'X', 'O' ou ''
//   vez                 : 'X' ou 'O'
//   status              : 'aguardando' (sem adversário), 'em_andamento' ou 'finalizada'
//   vencedor            : 'X', 'O', 'empate' ou null
//
// Um usuário pode ter várias partidas ao mesmo tempo (N partidas).
// As telas usam onSnapshot, então tudo se atualiza sozinho quando o adversário joga.

const partidas = () => db.collection('partidas');
const agora = () => firebase.firestore.FieldValue.serverTimestamp();

const nomeDe = (usuario) => usuario.displayName || usuario.email;
const meuSimbolo = (partida, uid) => (partida.jogadorX.uid === uid ? 'X' : 'O');
const adversarioDe = (partida, uid) => (meuSimbolo(partida, uid) === 'X' ? partida.jogadorO : partida.jogadorX);

// Mais recentes primeiro (atualizadoEm pode estar vazio por um instante logo depois de gravar)
const ordenar = (lista) =>
  [...lista].sort((a, b) => (b.atualizadoEm?.toMillis?.() || Date.now()) - (a.atualizadoEm?.toMillis?.() || Date.now()));

// Texto que resume a partida do ponto de vista do usuário
export function situacaoDaPartida(partida, uid) {
  if (partida.status === 'aguardando') return 'Aguardando um adversário entrar';
  const simbolo = meuSimbolo(partida, uid);
  if (partida.status === 'finalizada') {
    if (partida.vencedor === 'empate') return 'Terminou empatada';
    return partida.vencedor === simbolo ? 'Você venceu! 🎉' : 'Você perdeu';
  }
  return partida.vez === simbolo ? 'Sua vez de jogar!' : 'Esperando o adversário jogar';
}

export default function VelhaOnline({ usuario, onVoltar }) {
  const [partidaAberta, setPartidaAberta] = useState(null);

  if (partidaAberta) {
    return <Partida usuario={usuario} id={partidaAberta} onVoltar={() => setPartidaAberta(null)} />;
  }
  return <ListaDePartidas usuario={usuario} onAbrir={setPartidaAberta} onVoltar={onVoltar} />;
}

// ---------------------------------------------------------------------------
// Lista: minhas partidas, partidas abertas para entrar e botão de criar
// ---------------------------------------------------------------------------
function ListaDePartidas({ usuario, onAbrir, onVoltar }) {
  const [minhas, setMinhas] = useState([]);
  const [abertas, setAbertas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const erro = (error) => avisar('Erro', 'Não foi possível carregar as partidas: ' + error.message);

    const pararMinhas = partidas()
      .where('participantes', 'array-contains', usuario.uid)
      .onSnapshot((resultado) => {
        setMinhas(ordenar(resultado.docs.map((doc) => ({ id: doc.id, ...doc.data() }))));
        setCarregando(false);
      }, erro);

    const pararAbertas = partidas()
      .where('status', '==', 'aguardando')
      .onSnapshot((resultado) => {
        const lista = resultado.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setAbertas(ordenar(lista.filter((p) => p.jogadorX.uid !== usuario.uid)));
      }, erro);

    return () => {
      pararMinhas();
      pararAbertas();
    };
  }, [usuario.uid]);

  const criarPartida = async () => {
    try {
      const ref = await partidas().add({
        jogadorX: { uid: usuario.uid, nome: nomeDe(usuario) },
        jogadorO: null,
        participantes: [usuario.uid],
        tabuleiro: Array(9).fill(''),
        vez: 'X',
        status: 'aguardando',
        vencedor: null,
        criadoEm: agora(),
        atualizadoEm: agora(),
      });
      onAbrir(ref.id);
    } catch (error) {
      avisar('Erro', 'Não foi possível criar a partida: ' + error.message);
    }
  };

  // Entra numa partida aberta. A transação garante que só um jogador consiga entrar.
  const entrar = async (id) => {
    try {
      await db.runTransaction(async (transacao) => {
        const ref = partidas().doc(id);
        const doc = await transacao.get(ref);
        if (!doc.exists || doc.data().status !== 'aguardando') {
          throw new Error('Outra pessoa já entrou nessa partida.');
        }
        transacao.update(ref, {
          jogadorO: { uid: usuario.uid, nome: nomeDe(usuario) },
          participantes: firebase.firestore.FieldValue.arrayUnion(usuario.uid),
          status: 'em_andamento',
          atualizadoEm: agora(),
        });
      });
      onAbrir(id);
    } catch (error) {
      avisar('Aviso', error.message);
    }
  };

  const cancelar = async (id) => {
    try {
      await partidas().doc(id).delete();
    } catch (error) {
      avisar('Erro', 'Não foi possível cancelar: ' + error.message);
    }
  };

  const minhaVezPrimeiro = [...minhas].sort((a, b) => {
    const peso = (p) => (p.status === 'em_andamento' && p.vez === meuSimbolo(p, usuario.uid) ? 0 : p.status === 'finalizada' ? 2 : 1);
    return peso(a) - peso(b);
  });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltarArea}>
        <Text style={styles.voltar}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Jogo da velha online</Text>
      <Text style={styles.subtitulo}>
        Jogue contra outros usuários. Cada um joga na sua vez, e você pode ter várias partidas ao mesmo tempo.
      </Text>

      <TouchableOpacity style={styles.botao} onPress={criarPartida}>
        <Text style={styles.botaoTexto}>+ Criar nova partida</Text>
      </TouchableOpacity>

      <Text style={styles.secao}>Partidas abertas para entrar</Text>
      {abertas.length === 0 ? (
        <Text style={styles.vazio}>Nenhuma partida esperando adversário agora.</Text>
      ) : (
        abertas.map((p) => (
          <View key={p.id} style={styles.cartao}>
            <Text style={styles.cartaoTitulo}>{p.jogadorX.nome} está esperando um adversário</Text>
            <TouchableOpacity style={styles.botaoPequeno} onPress={() => entrar(p.id)}>
              <Text style={styles.botaoTexto}>Entrar e jogar</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      <Text style={styles.secao}>Minhas partidas</Text>
      {carregando ? (
        <ActivityIndicator style={styles.carregando} />
      ) : minhas.length === 0 ? (
        <Text style={styles.vazio}>Você ainda não tem partidas. Crie uma ou entre numa partida aberta.</Text>
      ) : (
        minhaVezPrimeiro.map((p) => {
          const adversario = adversarioDe(p, usuario.uid);
          const situacao = situacaoDaPartida(p, usuario.uid);
          const minhaVez = situacao === 'Sua vez de jogar!';
          return (
            <TouchableOpacity
              key={p.id}
              style={[styles.cartao, minhaVez && styles.cartaoMinhaVez]}
              onPress={() => onAbrir(p.id)}
            >
              <Text style={styles.cartaoTitulo}>
                Você ({meuSimbolo(p, usuario.uid)}) x {adversario ? adversario.nome : '???'}
              </Text>
              <Text style={[styles.cartaoSituacao, minhaVez && styles.textoMinhaVez]}>{situacao}</Text>
              {p.status === 'aguardando' && (
                <TouchableOpacity onPress={() => cancelar(p.id)}>
                  <Text style={styles.cancelar}>Cancelar partida</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Tabuleiro de uma partida, atualizado em tempo real
// ---------------------------------------------------------------------------
function Partida({ usuario, id, onVoltar }) {
  const [partida, setPartida] = useState(undefined);

  useEffect(() => {
    return partidas().doc(id).onSnapshot(
      (doc) => setPartida(doc.exists ? { id: doc.id, ...doc.data() } : null),
      (error) => avisar('Erro', error.message)
    );
  }, [id]);

  if (partida === undefined) {
    return <ActivityIndicator size="large" style={styles.carregando} />;
  }
  if (partida === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.vazio}>Essa partida foi cancelada.</Text>
        <TouchableOpacity style={styles.botao} onPress={onVoltar}>
          <Text style={styles.botaoTexto}>Voltar às partidas</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const simbolo = meuSimbolo(partida, usuario.uid);
  const adversario = adversarioDe(partida, usuario.uid);
  const minhaVez = partida.status === 'em_andamento' && partida.vez === simbolo;

  // A jogada é gravada numa transação: o Firestore confere de novo se é mesmo a sua vez
  // e se a casa está livre, para dois aparelhos não jogarem ao mesmo tempo.
  const jogar = async (casa) => {
    if (!minhaVez || partida.tabuleiro[casa]) return;
    try {
      const fim = await db.runTransaction(async (transacao) => {
        const ref = partidas().doc(id);
        const atual = (await transacao.get(ref)).data();
        if (atual.status !== 'em_andamento' || atual.vez !== simbolo || atual.tabuleiro[casa]) {
          throw new Error('Não é a sua vez.');
        }
        const tabuleiro = [...atual.tabuleiro];
        tabuleiro[casa] = simbolo;
        const resultado = verificarResultado(tabuleiro);
        transacao.update(ref, {
          tabuleiro,
          vez: simbolo === 'X' ? 'O' : 'X',
          status: resultado ? 'finalizada' : 'em_andamento',
          vencedor: resultado || null,
          atualizadoEm: agora(),
        });
        return resultado ? { resultado, atual } : null;
      });

      // Quem faz a última jogada registra o resultado dos dois jogadores no ranking
      if (fim) await registrarFim(fim.resultado, fim.atual);
    } catch (error) {
      avisar('Aviso', error.message);
    }
  };

  const registrarFim = async (resultado, p) => {
    if (resultado === 'empate') {
      await registrarResultado(p.jogadorX, 'empate');
      await registrarResultado(p.jogadorO, 'empate');
      return;
    }
    const vencedor = resultado === 'X' ? p.jogadorX : p.jogadorO;
    const perdedor = resultado === 'X' ? p.jogadorO : p.jogadorX;
    await registrarResultado(vencedor, 'vitoria');
    await registrarResultado(perdedor, 'derrota');
  };

  const situacao = situacaoDaPartida(partida, usuario.uid);

  return (
    <ScrollView contentContainerStyle={[styles.container, styles.centro]}>
      <TouchableOpacity onPress={onVoltar} style={styles.voltarArea}>
        <Text style={styles.voltar}>‹ Minhas partidas</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Partida online</Text>
      <Text style={styles.jogadores}>
        Você ({simbolo}) x {adversario ? `${adversario.nome} (${simbolo === 'X' ? 'O' : 'X'})` : 'aguardando adversário'}
      </Text>

      <View style={[styles.status, minhaVez && styles.statusMinhaVez]}>
        <Text style={[styles.statusTexto, minhaVez && styles.textoMinhaVez]}>{situacao}</Text>
      </View>

      <View style={styles.tabuleiro}>
        {partida.tabuleiro.map((valor, i) => (
          <TouchableOpacity key={i} style={styles.casa} onPress={() => jogar(i)} disabled={!minhaVez || !!valor}>
            <Text style={[styles.simbolo, valor === 'O' && styles.simboloO]}>{valor}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {partida.status === 'finalizada' && (
        <TouchableOpacity style={[styles.botao, styles.botaoFim]} onPress={onVoltar}>
          <Text style={styles.botaoTexto}>Voltar e jogar outra</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, padding: 20, backgroundColor: '#f5f5f5',
  },
  centro: {
    alignItems: 'center',
  },
  voltarArea: {
    alignSelf: 'flex-start', marginBottom: 10,
  },
  voltar: {
    color: '#6200ee', fontSize: 16,
  },
  title: {
    fontSize: 24, fontWeight: 'bold', marginBottom: 6,
  },
  subtitulo: {
    fontSize: 15, color: '#666', marginBottom: 16,
  },
  secao: {
    fontSize: 18, fontWeight: 'bold', marginTop: 24, marginBottom: 10,
  },
  vazio: {
    color: '#777', marginBottom: 8,
  },
  carregando: {
    marginTop: 20,
  },
  cartao: {
    backgroundColor: '#fff', padding: 16, borderRadius: 10, marginBottom: 10,
    borderLeftWidth: 5, borderLeftColor: '#999',
  },
  cartaoMinhaVez: {
    borderLeftColor: '#2e7d32', backgroundColor: '#e8f5e9',
  },
  cartaoTitulo: {
    fontSize: 16, fontWeight: 'bold', marginBottom: 6,
  },
  cartaoSituacao: {
    fontSize: 14, color: '#555',
  },
  textoMinhaVez: {
    color: '#2e7d32', fontWeight: 'bold',
  },
  cancelar: {
    color: '#e53935', marginTop: 8,
  },
  jogadores: {
    fontSize: 16, marginBottom: 12, textAlign: 'center',
  },
  status: {
    backgroundColor: '#fff', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 16,
    marginBottom: 16, borderWidth: 1, borderColor: '#ccc',
  },
  statusMinhaVez: {
    borderColor: '#2e7d32', backgroundColor: '#e8f5e9',
  },
  statusTexto: {
    fontSize: 17,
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
    backgroundColor: '#6200ee', padding: 15, borderRadius: 8, alignItems: 'center',
  },
  botaoPequeno: {
    backgroundColor: '#6200ee', paddingVertical: 10, borderRadius: 8, alignItems: 'center',
  },
  botaoFim: {
    marginTop: 20, paddingHorizontal: 30,
  },
  botaoTexto: {
    color: '#fff', fontSize: 16, fontWeight: 'bold',
  },
});
