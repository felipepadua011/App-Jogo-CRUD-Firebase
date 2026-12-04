"""
Exporta as coleções do Firestore do projeto para arquivos JSON nesta pasta.

Uso:  python exportar_firestore.py

Lê pela API REST pública do Firestore, que funciona enquanto as regras do banco
permitirem leitura (modo de teste). Gera, para cada coleção:
  - <colecao>.json      -> documentos em JSON simples (fácil de ler)
  - firestore/<colecao>.json -> resposta original da API, com os tipos do Firestore
"""
import json
import os
import urllib.request

PROJETO = 'crud-clientes-1811'
COLECOES = ['jogadores', 'partidas', 'clientes']
BASE = f'https://firestore.googleapis.com/v1/projects/{PROJETO}/databases/(default)/documents'
PASTA = os.path.dirname(os.path.abspath(__file__))


def converter(valor):
    """Converte um valor tipado do Firestore (stringValue, integerValue...) em JSON simples."""
    tipo, conteudo = next(iter(valor.items()))
    if tipo == 'integerValue':
        return int(conteudo)
    if tipo == 'doubleValue':
        return float(conteudo)
    if tipo == 'nullValue':
        return None
    if tipo == 'mapValue':
        return {k: converter(v) for k, v in conteudo.get('fields', {}).items()}
    if tipo == 'arrayValue':
        return [converter(v) for v in conteudo.get('values', [])]
    return conteudo  # stringValue, booleanValue, timestampValue, referenceValue...


def baixar(colecao):
    documentos, token = [], None
    while True:
        url = f'{BASE}/{colecao}?pageSize=300' + (f'&pageToken={token}' if token else '')
        with urllib.request.urlopen(url) as resposta:
            pagina = json.load(resposta)
        documentos += pagina.get('documents', [])
        token = pagina.get('nextPageToken')
        if not token:
            return documentos


def main():
    os.makedirs(os.path.join(PASTA, 'firestore'), exist_ok=True)
    for colecao in COLECOES:
        documentos = baixar(colecao)
        with open(os.path.join(PASTA, 'firestore', f'{colecao}.json'), 'w', encoding='utf-8') as f:
            json.dump({'documents': documentos}, f, ensure_ascii=False, indent=2)
        simples = [
            {'id': d['name'].rsplit('/', 1)[-1], **{k: converter(v) for k, v in d.get('fields', {}).items()}}
            for d in documentos
        ]
        with open(os.path.join(PASTA, f'{colecao}.json'), 'w', encoding='utf-8') as f:
            json.dump(simples, f, ensure_ascii=False, indent=2)
        print(f'{colecao}: {len(documentos)} documento(s)')


if __name__ == '__main__':
    main()
