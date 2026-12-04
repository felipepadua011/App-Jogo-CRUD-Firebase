# Banco de dados — Cloud Firestore

O ArenaPlay usa o **Firebase** como persistência remota:

- **Firebase Authentication** (e-mail e senha): login, cadastro e recuperação de senha.
- **Cloud Firestore**: dados dos jogadores, pontuações do ranking e partidas online.

Projeto Firebase: `crud-clientes-1811` · Banco: `(default)` · Local: `southamerica-east1` (São Paulo)

## Arquivos desta pasta

| Arquivo | Conteúdo |
|---|---|
| `jogadores.json` | Exportação da coleção `jogadores` (JSON simples) |
| `partidas.json` | Exportação da coleção `partidas` (JSON simples) |
| `clientes.json` | Exportação da coleção `clientes` (CRUD da aula de 18/11) |
| `firestore/*.json` | As mesmas coleções no formato original da API do Firestore, com os tipos de cada campo |
| `firestore.rules` | Regras de segurança do banco (as atuais, de teste, e as recomendadas) |
| `exportar_firestore.py` | Script que gera os arquivos acima (`python exportar_firestore.py`) |

> A opção **Importar/Exportar** do console do Firestore grava a exportação num bucket do Google Cloud Storage e só fica disponível no plano pago (Blaze). Como o projeto está no plano gratuito (Spark), a exportação foi feita pelo script `exportar_firestore.py`, que lê as mesmas coleções pela API REST do Firestore.

## Estrutura das coleções

### `jogadores` — um documento por usuário (id = `uid` do Firebase Authentication)

| Campo | Tipo | Descrição |
|---|---|---|
| `nome` | string | Nome informado no cadastro |
| `email` | string | E-mail da conta |
| `vitorias` | number | **Pontuação do ranking** (1 ponto por vitória em qualquer jogo) |
| `derrotas` | number | Total de derrotas |
| `empates` | number | Total de empates |
| `acertos` | number | Total de respostas certas no quiz |
| `criadoEm` | timestamp | Data do cadastro |

O ranking ordena por `vitorias` (decrescente) e mostra 9 jogadores: os 4 logo acima do usuário logado, ele mesmo e os 4 logo abaixo.

### `partidas` — jogo da velha online (multiplayer)

| Campo | Tipo | Descrição |
|---|---|---|
| `jogadorX` | map `{ uid, nome }` | Quem criou a partida (joga com X e começa) |
| `jogadorO` | map `{ uid, nome }` ou null | Quem entrou na partida (joga com O) |
| `participantes` | array de `uid` | Usado para listar as partidas de cada usuário |
| `tabuleiro` | array de 9 strings | `'X'`, `'O'` ou `''` (casa vazia) |
| `vez` | string | `'X'` ou `'O'`: de quem é a vez |
| `status` | string | `aguardando` (sem adversário), `em_andamento` ou `finalizada` |
| `vencedor` | string ou null | `'X'`, `'O'` ou `'empate'` |
| `criadoEm`, `atualizadoEm` | timestamp | Datas de criação e da última jogada |

Cada jogada é gravada numa **transação** do Firestore, que confere de novo se é a vez do jogador e se a casa está livre. Assim dois aparelhos não jogam ao mesmo tempo. As telas usam `onSnapshot` (tempo real): quando um jogador faz a jogada, o tabuleiro do outro atualiza sozinho.

### `clientes` — CRUD da aula de 18/11 (`codigo`, `nome`, `foto`)

Coleção do exercício anterior da disciplina, que usa o mesmo projeto Firebase.
