import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { registrarResultado } from '../utils/resultado';

// Quantas perguntas por partida e quantos acertos contam como vitória
const PERGUNTAS_POR_PARTIDA = 5;
const ACERTOS_PARA_VENCER = 3;

// Banco de perguntas por tema
// A primeira opção de cada pergunta é sempre a correta (a ordem é embaralhada na hora de jogar)
const TEMAS = {
  'Conhecimentos gerais': [
    { pergunta: 'Quantos dias tem um ano bissexto?', opcoes: ['366', '365', '364', '367'] },
    { pergunta: 'Qual é o maior planeta do Sistema Solar?', opcoes: ['Júpiter', 'Saturno', 'Terra', 'Netuno'] },
    { pergunta: 'Quem pintou a Mona Lisa?', opcoes: ['Leonardo da Vinci', 'Michelangelo', 'Van Gogh', 'Picasso'] },
    { pergunta: 'Qual gás as plantas absorvem na fotossíntese?', opcoes: ['Gás carbônico', 'Oxigênio', 'Hidrogênio', 'Nitrogênio'] },
    { pergunta: 'Quanto é 7 × 8?', opcoes: ['56', '54', '64', '48'] },
    { pergunta: 'Qual é a fórmula química da água?', opcoes: ['H₂O', 'CO₂', 'O₂', 'NaCl'] },
    { pergunta: 'Quantos lados tem um hexágono?', opcoes: ['6', '5', '7', '8'] },
    { pergunta: 'Em que ano os portugueses chegaram ao Brasil?', opcoes: ['1500', '1492', '1822', '1889'] },
  ],
  'Tecnologia': [
    { pergunta: 'O que significa a sigla HTML?', opcoes: ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyper Transfer Machine Language'] },
    { pergunta: 'Qual empresa criou o React Native?', opcoes: ['Meta (Facebook)', 'Google', 'Microsoft', 'Apple'] },
    { pergunta: 'Qual linguagem é usada para programar em React Native?', opcoes: ['JavaScript', 'Java', 'C#', 'Swift'] },
    { pergunta: 'O Firestore é um banco de dados de qual tipo?', opcoes: ['NoSQL (documentos)', 'Relacional (SQL)', 'Planilha', 'Arquivo de texto'] },
    { pergunta: 'Quantos bits tem um byte?', opcoes: ['8', '4', '16', '10'] },
    { pergunta: 'Qual destes é um sistema operacional de celular?', opcoes: ['Android', 'Excel', 'Chrome', 'Photoshop'] },
    { pergunta: 'O que é o Git?', opcoes: ['Um sistema de controle de versão', 'Uma linguagem de programação', 'Um navegador', 'Um banco de dados'] },
    { pergunta: 'Qual comando SQL é usado para buscar dados?', opcoes: ['SELECT', 'INSERT', 'DELETE', 'UPDATE'] },
  ],
  'Geografia': [
    { pergunta: 'Qual é a capital do Brasil?', opcoes: ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'] },
    { pergunta: 'Qual é o maior país da América do Sul?', opcoes: ['Brasil', 'Argentina', 'Peru', 'Colômbia'] },
    { pergunta: 'Em qual estado fica Poços de Caldas?', opcoes: ['Minas Gerais', 'São Paulo', 'Goiás', 'Paraná'] },
    { pergunta: 'Qual é o maior oceano do planeta?', opcoes: ['Pacífico', 'Atlântico', 'Índico', 'Ártico'] },
    { pergunta: 'Qual é o maior rio do Brasil em volume de água?', opcoes: ['Amazonas', 'São Francisco', 'Paraná', 'Tietê'] },
    { pergunta: 'Qual é a capital da Argentina?', opcoes: ['Buenos Aires', 'Montevidéu', 'Santiago', 'Lima'] },
    { pergunta: 'Quantos estados o Brasil tem (sem contar o Distrito Federal)?', opcoes: ['26', '27', '25', '24'] },
    { pergunta: 'Em qual continente fica o Egito?', opcoes: ['África', 'Ásia', 'Europa', 'Oceania'] },
  ],
  'Esportes': [
    { pergunta: 'Quantos jogadores de cada time ficam em campo no futebol?', opcoes: ['11', '10', '9', '12'] },
    { pergunta: 'Em qual país foi a Copa do Mundo de 2014?', opcoes: ['Brasil', 'Alemanha', 'Rússia', 'África do Sul'] },
    { pergunta: 'Em qual esporte se usa raquete e peteca?', opcoes: ['Badminton', 'Tênis', 'Squash', 'Pingue-pongue'] },
    { pergunta: 'Quantos pontos vale uma cesta de fora do arco no basquete?', opcoes: ['3', '2', '1', '4'] },
    { pergunta: 'Quantos sets um time precisa vencer para ganhar uma partida de vôlei?', opcoes: ['3', '2', '4', '5'] },
    { pergunta: 'Qual piloto brasileiro foi tricampeão de Fórmula 1 e morreu em 1994?', opcoes: ['Ayrton Senna', 'Nelson Piquet', 'Rubens Barrichello', 'Emerson Fittipaldi'] },
    { pergunta: 'De quantos em quantos anos acontecem os Jogos Olímpicos de Verão?', opcoes: ['4', '2', '3', '5'] },
    { pergunta: 'No xadrez, qual peça se move em "L"?', opcoes: ['Cavalo', 'Bispo', 'Torre', 'Rainha'] },
  ],
};

// Embaralha uma lista (algoritmo de Fisher-Yates)
function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Sorteia as perguntas da partida, já com as opções embaralhadas
function montarPartida(tema) {
  return embaralhar(TEMAS[tema])
    .slice(0, PERGUNTAS_POR_PARTIDA)
    .map((p) => ({ pergunta: p.pergunta, correta: p.opcoes[0], opcoes: embaralhar(p.opcoes) }));
}

export default function Quiz({ usuario, onVoltar }) {
  const [tema, setTema] = useState(null);
  const [perguntas, setPerguntas] = useState([]);
  const [atual, setAtual] = useState(0);
  const [escolhida, setEscolhida] = useState(null);
  const [acertos, setAcertos] = useState(0);
  const [terminou, setTerminou] = useState(false);

  const comecar = (temaEscolhido) => {
    setTema(temaEscolhido);
    setPerguntas(montarPartida(temaEscolhido));
    setAtual(0);
    setEscolhida(null);
    setAcertos(0);
    setTerminou(false);
  };

  const responder = (opcao) => {
    if (escolhida) return; // já respondeu esta pergunta
    setEscolhida(opcao);
    if (opcao === perguntas[atual].correta) setAcertos((a) => a + 1);
  };

  const proxima = () => {
    if (atual + 1 < perguntas.length) {
      setAtual(atual + 1);
      setEscolhida(null);
      return;
    }
    // Fim da partida: registra no ranking
    setTerminou(true);
    const resultado = acertos >= ACERTOS_PARA_VENCER ? 'vitoria' : 'derrota';
    registrarResultado(usuario, resultado, acertos).catch((error) => console.error(error));
  };

  const voltar = (
    <TouchableOpacity onPress={tema ? () => setTema(null) : onVoltar} style={styles.voltarArea}>
      <Text style={styles.voltar}>‹ {tema ? 'Trocar tema' : 'Voltar'}</Text>
    </TouchableOpacity>
  );

  // 1. Escolha do tema
  if (!tema) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        {voltar}
        <Text style={styles.title}>Quiz</Text>
        <Text style={styles.subtitulo}>
          Escolha um tema. São {PERGUNTAS_POR_PARTIDA} perguntas; acertando {ACERTOS_PARA_VENCER} ou mais, você vence.
        </Text>
        {Object.keys(TEMAS).map((nome) => (
          <TouchableOpacity key={nome} style={styles.cartaoTema} onPress={() => comecar(nome)}>
            <Text style={styles.cartaoTemaTexto}>{nome}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  // 3. Resultado final
  if (terminou) {
    const venceu = acertos >= ACERTOS_PARA_VENCER;
    return (
      <ScrollView contentContainerStyle={styles.container}>
        {voltar}
        <Text style={styles.title}>{venceu ? 'Você venceu! 🎉' : 'Não foi dessa vez.'}</Text>
        <Text style={styles.resultado}>
          Você acertou {acertos} de {perguntas.length} perguntas de {tema}.
        </Text>
        <TouchableOpacity style={styles.botao} onPress={() => comecar(tema)}>
          <Text style={styles.botaoTexto}>Jogar novamente</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botaoSecundario} onPress={() => setTema(null)}>
          <Text style={styles.botaoSecundarioTexto}>Escolher outro tema</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // 2. Pergunta atual
  const item = perguntas[atual];
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {voltar}
      <Text style={styles.progresso}>
        {tema} — pergunta {atual + 1} de {perguntas.length} · acertos: {acertos}
      </Text>
      <Text style={styles.pergunta}>{item.pergunta}</Text>

      {item.opcoes.map((opcao) => {
        // Depois de responder: a correta fica verde e a escolhida errada fica vermelha
        const ehCorreta = escolhida && opcao === item.correta;
        const ehErrada = escolhida === opcao && opcao !== item.correta;
        return (
          <TouchableOpacity
            key={opcao}
            style={[styles.opcao, ehCorreta && styles.opcaoCorreta, ehErrada && styles.opcaoErrada]}
            onPress={() => responder(opcao)}
          >
            <Text style={[styles.opcaoTexto, (ehCorreta || ehErrada) && styles.opcaoTextoMarcado]}>{opcao}</Text>
          </TouchableOpacity>
        );
      })}

      {escolhida && (
        <>
          <Text style={styles.feedback}>
            {escolhida === item.correta ? 'Acertou! ✅' : `Errou. A resposta certa é: ${item.correta}`}
          </Text>
          <TouchableOpacity style={styles.botao} onPress={proxima}>
            <Text style={styles.botaoTexto}>
              {atual + 1 < perguntas.length ? 'Próxima pergunta' : 'Ver resultado'}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, padding: 20, backgroundColor: '#f5f5f5',
  },
  voltarArea: {
    alignSelf: 'flex-start', marginBottom: 10,
  },
  voltar: {
    color: '#6200ee', fontSize: 16,
  },
  title: {
    fontSize: 24, fontWeight: 'bold', marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15, color: '#666', marginBottom: 20,
  },
  cartaoTema: {
    backgroundColor: '#fff', padding: 18, borderRadius: 10, marginBottom: 12,
    borderLeftWidth: 5, borderLeftColor: '#6200ee',
  },
  cartaoTemaTexto: {
    fontSize: 18, fontWeight: 'bold',
  },
  progresso: {
    fontSize: 14, color: '#666', marginBottom: 12,
  },
  pergunta: {
    fontSize: 20, fontWeight: 'bold', marginBottom: 20,
  },
  opcao: {
    backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 10,
    borderWidth: 1, borderColor: '#ccc',
  },
  opcaoCorreta: {
    backgroundColor: '#2e7d32', borderColor: '#2e7d32',
  },
  opcaoErrada: {
    backgroundColor: '#e53935', borderColor: '#e53935',
  },
  opcaoTexto: {
    fontSize: 16,
  },
  opcaoTextoMarcado: {
    color: '#fff', fontWeight: 'bold',
  },
  feedback: {
    fontSize: 16, marginVertical: 12, textAlign: 'center',
  },
  resultado: {
    fontSize: 18, marginVertical: 20,
  },
  botao: {
    backgroundColor: '#6200ee', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 6,
  },
  botaoTexto: {
    color: '#fff', fontSize: 16, fontWeight: 'bold',
  },
  botaoSecundario: {
    borderWidth: 1, borderColor: '#6200ee', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 12,
  },
  botaoSecundarioTexto: {
    color: '#6200ee', fontSize: 16, fontWeight: 'bold',
  },
});
