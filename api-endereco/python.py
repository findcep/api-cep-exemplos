"""API Endereço: encontra o CEP pelo nome da rua, bairro ou cidade.

Requer Python 3.10+ e requests (pip install requests).
Rode com: python python.py ["termo de busca"]
"""
import os
import sys

import requests

# Ambiente de desenvolvimento, com amostra de 1% dos dados.
# Em produção, use o ENDPOINT e o FID que chegam por e-mail.
ENDPOINT = os.getenv("FINDCEP_ENDPOINT", "https://example.api.findcep.com")
FID = os.getenv("FINDCEP_FID", "E1NHRO71JEONCF")  # vai no header Referer

TIMEOUT = (3, 10)  # segundos: conexão, leitura


def pesquisar_endereco(termo: str, inicio: int = 0, quantidade: int = 10) -> tuple[int, list[dict]]:
    """Devolve (total, enderecos) para o termo de busca."""
    resposta = requests.post(
        f"{ENDPOINT}/v1/endereco/pesquisa",
        headers={"Referer": FID, "Accept": "application/json"},
        json={
            "id": "pesquisa_endereco",
            "params": {"from": inicio, "size": quantidade, "query_string": termo},
        },
        timeout=TIMEOUT,
    )
    if resposta.status_code == 401:
        raise PermissionError("401: confira o FID enviado no header Referer")
    resposta.raise_for_status()

    hits = resposta.json()["hits"]
    total = hits.get("total", {}).get("value", 0)
    # sem resultado, a API não manda hits.hits
    return total, [hit["_source"] for hit in hits.get("hits", [])]


if __name__ == "__main__":
    termo = sys.argv[1] if len(sys.argv) > 1 else "avenida pacaembu"
    try:
        total, enderecos = pesquisar_endereco(termo, quantidade=5)
        print(f"{termo}: {total} resultados")
        for e in enderecos:
            print(f"{e['cep']}  {e['endereco']}")
    except (PermissionError, requests.RequestException) as erro:
        print(f"{termo}: {erro}")
