# ArenaPlay — Jogos com Ranking e Multiplayer Online

`PPC-CC: PUC Poços de Caldas - Ciência da Computação`

`Disciplina: Engenharia de Aplicações Móveis`

`2026 - Semestre 2`

## Integrantes

- Felipe Pereira de Padua (felipepadua011 - felipe2007padua@gmail.com)

## Professor

- Prof. M. Sc. Will Machado

### Executar no celular (Expo Go)

Aponte a câmera do celular (ou o leitor do app **Expo Go**) para o QR Code abaixo:

<img src="docs/img/qrcode-expo-go.png" alt="QR Code para abrir o ArenaPlay no Expo Go" width="260"/>

Ou abra o projeto no Snack: https://snack.expo.dev/@felipeapdua/jogos-da-dupla

<BR/>
<i>*Os conteúdos a serem entregues são alinhados conforme solicitado pelo(a) professor(a) da disciplina.</i>


# Sobre o projeto

O **ArenaPlay** é um aplicativo móvel de jogos com ranking entre usuários. O jogador cria uma conta, faz login e escolhe entre jogos contra o computador ou partidas online contra outros usuários. Cada vitória vale 1 ponto no ranking, que fica salvo no Firebase.

## O que foi feito

- **Autenticação:** login com e-mail e senha, recuperação de senha ("Esqueci minha senha") por e-mail e botão para ir ao cadastro.
- **Cadastro de usuários:** só os campos necessários (nome, e-mail, senha e confirmação). Ao cadastrar, o jogador também é criado no banco com a pontuação zerada.
- **Jogos contra o computador (single-player):** o usuário pontua sempre que vence o computador.
  - **Quiz:** 4 temas (Conhecimentos gerais, Tecnologia, Geografia e Esportes), 5 perguntas sorteadas por partida; acertando 3 ou mais, é vitória.
  - **Jogo da velha:** o computador ganha quando pode, bloqueia o jogador e prefere centro e cantos.
  - **Batalha naval:** tabuleiro 6×6 com 3 navios de cada lado. Quando o computador acerta um navio, ele passa a mirar nas casas vizinhas.
- **Jogo da velha online (multiplayer — ponto extra):** um usuário cria uma partida e outro entra. Cada um espera a vez do outro, e o tabuleiro atualiza em tempo real nos dois aparelhos. Cada usuário pode ter **N partidas** ao mesmo tempo, e a lista destaca aquelas em que é a sua vez.
- **Ranking:** mostra 9 jogadores (posição, nome e pontuação): os 4 com pontuação logo acima do jogador logado, o próprio jogador (destacado) e os 4 logo abaixo. Perto do topo ou do fim do ranking, a lista é completada para continuar com 9.
- **Rodapé de navegação** com as telas **Rank**, **Jogar** e **Sobre**, e botão para sair da conta.

## Ferramentas e tecnologias

- **React Native** com **Expo (SDK 54)**: desenvolvimento do app para Android e iOS.
- **Expo Snack**: editor online, execução no navegador e no celular pelo **Expo Go**.
- **Firebase Authentication**: login, cadastro e recuperação de senha por e-mail.
- **Cloud Firestore**: persistência remota de jogadores, pontuações e partidas online, com transações (para respeitar a vez de cada jogador) e atualização em tempo real (`onSnapshot`).
- **JavaScript (ES2020)**, **Git** e **GitHub**.


# Documentação

<a href="docs/README.md"> Documentação </a>


# Apresentação

<a href="presentation/README.md"> Apresentação </a>

<a href="presentation/apresentacao-arenaplay.mp4"> ▶ Vídeo de demonstração do projeto (MP4)</a>


# Código

<a href="src/README.md"> Código Fonte</a>

<a href="src/bd/README.md"> Banco de dados (Firestore)</a>
