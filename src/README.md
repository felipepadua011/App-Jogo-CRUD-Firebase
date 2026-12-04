# Instruções de utilização

## Executar pelo Expo Go (mais fácil)

1. Instale o app **Expo Go** no celular (Android ou iOS).
2. Leia o QR Code do [README principal](../README.md) com a câmera ou pelo Expo Go.
3. Crie uma conta na tela de **Cadastro** e jogue.

O projeto também abre no navegador pelo Snack: https://snack.expo.dev/@felipeapdua/jogos-da-dupla

## Executar no computador

1. Instale o [Node.js](https://nodejs.org) (versão 20 ou mais nova).
2. Preencha as credenciais do seu projeto Firebase em `firebaseConfig.js`
   (Console do Firebase > Configurações do projeto > Seus apps > app Web > Config).
3. No Firebase, ative **Authentication > E-mail/senha** e crie o **Firestore Database**.
4. Nesta pasta, rode:

```bash
npm install
npx expo install --fix
npx expo start
```

5. Leia o QR Code que aparece no terminal com o Expo Go.

## Estrutura do código

```
src/
├── App.js                 Controle de login e telas com rodapé
├── firebaseConfig.js      Conexão com o Firebase (auth e Firestore)
├── components/
│   └── Rodape.js          Rodapé com Rank | Jogar | Sobre
├── screens/
│   ├── Login.js           Autenticação e "Esqueci minha senha"
│   ├── Cadastro.js        Cadastro de usuários
│   ├── Rank.js            Ranking (4 acima e 4 abaixo do jogador)
│   ├── Jogar.js           Escolha do jogo
│   ├── Quiz.js            Quiz contra o computador
│   ├── JogoDaVelha.js     Jogo da velha contra o computador
│   ├── BatalhaNaval.js    Batalha naval contra o computador
│   ├── VelhaOnline.js     Jogo da velha online (multiplayer)
│   └── Sobre.js           Informações do app e botão de sair
├── utils/
│   ├── velha.js           Regras do jogo da velha (usadas offline e online)
│   ├── resultado.js       Soma vitórias, derrotas e empates no Firestore
│   ├── avisar.js          Mensagens (Alert no celular, alert no navegador)
│   └── erros.js           Tradução dos erros do Firebase Authentication
└── bd/                    Exportação e documentação do banco Firestore
```

## Histórico de versões

### [1.0.0] - 04/12/26
#### Adicionado
- Autenticação, cadastro e recuperação de senha com Firebase Authentication.
- Jogos contra o computador: quiz, jogo da velha e batalha naval.
- Jogo da velha online multiplayer com várias partidas por usuário.
- Ranking com os 4 jogadores acima e os 4 abaixo do jogador logado.
- Exportação do banco Firestore em `src/bd`.
